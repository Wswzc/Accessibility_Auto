import { GoogleGenAI, Type } from "@google/genai";
import { AuditReport, Severity, TestScript } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_FAST = 'gemini-2.5-flash';

// Schema for structured JSON output for the Audit Report
const auditSchema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER, description: "A score from 0 to 100 representing accessibility compliance." },
    summary: { type: Type.STRING, description: "A brief executive summary of the findings in Simplified Chinese." },
    violations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          impact: { type: Type.STRING, enum: ["Critical", "Serious", "Moderate", "Minor"] },
          title: { type: Type.STRING, description: "Title in Simplified Chinese" },
          description: { type: Type.STRING, description: "Description in Simplified Chinese" },
          remediation: { type: Type.STRING, description: "Technical advice on how to fix the issue in Simplified Chinese." },
          affectedCode: { type: Type.STRING, description: "The specific HTML/JSX snippet OR description of the UI element causing the issue." },
          wcagCriterion: { type: Type.STRING, description: "The WCAG success criterion violated (e.g. 1.3.1)." },
        },
        required: ["id", "impact", "title", "description", "remediation", "wcagCriterion"]
      }
    }
  },
  required: ["score", "summary", "violations"]
};

export const runAiAudit = async (htmlCode: string): Promise<AuditReport> => {
  try {
    const prompt = `
      You are a Senior Accessibility Engineer using WCAG 2.1 AA standards.
      Analyze the following code snippet (HTML or JSX) for accessibility violations.
      Be strict but fair. If the code is perfect, return a score of 100 and an empty violations array.

      IMPORTANT: Respond in Simplified Chinese (简体中文) for all text fields (summary, title, description, remediation).

      Code to analyze:
      \`\`\`
      ${htmlCode}
      \`\`\`
    `;

    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: auditSchema,
        systemInstruction: "You are an expert in Digital Accessibility and WCAG compliance. Always respond in Simplified Chinese.",
      }
    });

    const data = JSON.parse(response.text);
    return {
      ...data,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error("Audit failed", error);
    throw new Error("无法生成审计报告。");
  }
};

export const runImageAudit = async (base64Image: string): Promise<AuditReport> => {
  try {
    const prompt = `
      Analyze this UI screenshot for Accessibility (WCAG 2.1 AA) violations.
      Focus on:
      1. Color Contrast (text vs background)
      2. Touch Target Size (buttons/inputs too small)
      3. Text Readability (font size, spacing)
      4. Visual Hierarchy & Layout
      5. Missing visible labels for icons
      
      IMPORTANT: Respond in Simplified Chinese (简体中文) for all text fields (summary, title, description, remediation).
      For 'affectedCode', describe the visual UI element in Chinese (e.g., "右上角的红色提交按钮").
      Be strict. If it looks good, give a high score.
    `;

    // Remove data URL prefix if present for the API call
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: cleanBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: auditSchema,
        systemInstruction: "You are an expert Audit Accessibility Engineer analyzing UI screenshots. Always respond in Simplified Chinese.",
      }
    });

    const data = JSON.parse(response.text);
    return {
      ...data,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error("Image audit failed", error);
    throw new Error("无法分析截图。");
  }
};

export const generateAutomationScript = async (description: string, framework: 'Playwright' | 'Cypress', platform: 'Web' | 'Desktop' = 'Web'): Promise<TestScript> => {
  try {
    let prompt = '';

    if (platform === 'Desktop' && framework === 'Playwright') {
        prompt = `
        You are an expert Test Automation Engineer. Write a COMPLETE, STANDALONE Node.js script (JavaScript) to automate accessibility testing for a Desktop Electron application using Playwright.
        
        The user wants to scan this application: "${description}".
        (If the path contains backslashes like C:\\, ensure they are escaped in the string).

        The script MUST be production-ready and include the following ADVANCED features (do not use placeholders, write the real logic):

        1. **Dependencies**: 
           - Include a comment at the top listing required packages: 'npm install playwright axe-core axe-html-reporter'.
           
        2. **Setup**: 
           - Use 'const { _electron: electron } = require("playwright");'
           - Launch the app using the executable path extracted from the description.
           - Wait for the first window.

        3. **Axe Injection**: 
           - Since local files can't run scripts from CDN easily, read 'axe-core' source from node_modules:
             \`const axeSource = require('axe-core').source;\`
           - Inject it into the page: \`await window.evaluate((source) => { ... }, axeSource);\`.

        4. **Deep Inspection Logic (Crucial)**:
           - Implement a helper \`scanPage(page, name)\` that runs \`axe.run\`.
           - Implement \`runKeyboardAndFocusChecks(page)\`: Iterate all interactive elements (button, input, a, [tabindex]), \`focus()\` them, and check \`window.getComputedStyle(el).outline\` or \`boxShadow\`. Return elements with no visible focus.
           - Implement \`runZoomCheck(page)\`: Set \`document.body.style.zoom = '2'\` and check if \`scrollWidth > innerWidth\`.
           - Implement \`saveFocusScreenshots(page, problems)\`: Take screenshots of elements with focus issues.

        5. **Execution Flow**:
           - Connect to the app.
           - Navigate to key views if mentioned in the description (or just scan the initial page).
           - Run all checks (Axe, Focus, Zoom).
           - Consolidate results.

        6. **Reporting**:
           - Use \`createHtmlReport\` from 'axe-html-reporter' to generate an HTML file.
           - Save detailed JSON for the extra checks (focus/zoom).

        7. **Language**:
           - Write ALL comments and console logs in Simplified Chinese (简体中文).
        
        Output ONLY the JavaScript code. No markdown formatting.
      `;
    } else {
        prompt = `
        Generate a complete, runnable automated accessibility test script using ${framework} for a WEB application.
        
        Requirements:
        1. If Playwright, use '@axe-core/playwright'.
        2. If Cypress, use 'cypress-axe'.
        3. The test should specifically target the following user scenario or page description: "${description}".
        4. Include comments explaining what is being tested in Simplified Chinese (简体中文).
        5. Return ONLY the code, no markdown wrapping.
      `;
    }

    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        systemInstruction: "You are a QA Automation Lead specializing in Accessibility Testing. You write robust, production-grade code.",
      }
    });

    let code = response.text;
    // Strip markdown if present (defense in depth)
    code = code.replace(/^```(typescript|javascript|ts|js)?\n/, '').replace(/```$/, '');

    return {
      framework,
      code: code.trim(),
      description
    };
  } catch (error) {
    console.error("Script generation failed", error);
    throw new Error("无法生成测试脚本。");
  }
};