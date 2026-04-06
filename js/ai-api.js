/**
 * ai-api.js
 * Handles all requests to the Google Gemini API.
 * Depends on storage.js for managing state to fetch the API key.
 */

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

class AIService {
    // ==========================================
    // GEMINI - ROADMAP CREATION 
    // ==========================================
    static async generateRoadmap(skill, timeframeWeeks, hoursPerDay, currentLevel) {
        const prompt = `
      You are an expert AI Learning Mentor. Create a detailed, day-by-day learning roadmap for a student.
      Skill: ${skill}
      Timeframe: ${timeframeWeeks} weeks
      Study time: ${hoursPerDay} hours per day
      Current skill level: ${currentLevel}
      
      Output ONLY a valid JSON object with the following structure:
      {
        "title": "String - Roadmap Title",
        "description": "String - Brief motivating intro",
        "stages": [
          {
            "stageName": "String - Stage Title (e.g. Stage 1: Basics)",
            "days": [
              {
                "dayNumber": Number,
                "topic": "String - Concise topic name",
                "description": "String - Brief description of what to learn"
              }
            ]
          }
        ]
      }
      Do not wrap it in markdown block quotes. Provide raw JSON.
    `;

        return this._makeGeminiRequest(prompt);
    }

    // ==========================================
    // GEMINI - MODULE CONTENT, TUTOR, AND NOTES
    // ==========================================
    
    static async generateModuleContent(topic, description, skillLevel) {
        const prompt = `
      You are an expert AI Learning Mentor. Create a lesson module for a student at level '${skillLevel}'.
      Topic: ${topic}
      Description Context: ${description}
      
      Please provide a comprehensive explanation including:
      1. What is it and why is it important?
      2. 2-3 Clear, practical examples (with code if applicable).
      3. A tiny practice exercise for the student to try.
      
      Format the output in clean HTML (using tags like <h2>, <p>, <ul>, <pre><code>). 
      Do NOT include <html>, <head>, or <body> tags. Output only the content.
    `;

        return this._makeGeminiRequest(prompt);
    }

    static async chatWithTutor(message, context = "") {
        const prompt = `
      You are an expert AI Learning Mentor named "PathFinder AI". You are friendly, encouraging, and highly knowledgeable.
      Context of current lesson: ${context}
      
      Student says: "${message}"
      
      Provide a helpful, educational response. Keep it concise but informative. Format code snippets in Markdown.
    `;

        return this._makeGeminiRequest(prompt);
    }

    static async summarizeIntoNotes(textToSummarize) {
        const prompt = `
          Extract the key learning points, concepts, and code snippets from the following text and output them as concise bullet points.
          Text:
          ${textToSummarize}
          
          Provide the output as an HTML bulleted list (<ul><li>...</li></ul>). Do NOT wrap in markdown blocks.
      `;
        return this._makeGeminiRequest(prompt);
    }

    static async generateQuizAndChallenge(topic, description, skillLevel) {
        const prompt = `
          You are an expert AI Learning Mentor. 
          Topic: ${topic}
          Context: ${description}
          Level: ${skillLevel}
          
          Generate a JSON object containing:
          1. A relevant coding challenge related to this topic (LeetCode, CodeChef, or HackerRank style). 
          2. A 3-question multiple-choice quiz to test understanding.

          Output exactly this JSON format, with NO markdown backticks or extra text:
          {
            "challenge": {
              "title": "String - Challenge name",
              "platform": "String - e.g. LeetCode / CodeChef",
              "description": "String - Brief problem description or simulated link wrapper",
              "link": "String - Simulated url or suggested search query to find it"
            },
            "quiz": [
              {
                "question": "String",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correctIndex": Number (0-3)
              }
            ]
          }
        `;
        return this._makeGeminiRequest(prompt);
    }

    // ==========================================
    // HTTP FETCH LOGIC
    // ==========================================

    static async _makeGeminiRequest(promptText) {
        const primaryKey = window.storage ? window.storage.getGeminiKey() : null;
        // Optionally fallback to the previous hardcoded key from their ollama-api.js if logic fails
        const fallbackKey = 'AIzaSyBFvr_S0g7cmR4ihw8RUnegOOXUkKtdRC0';
        const GEMINI_API_KEY = primaryKey || fallbackKey;
        
        if (!GEMINI_API_KEY) {
            alert("Missing Gemini API Key. Please add your keys on the Login page.");
            window.location.href = 'index.html';
            throw new Error("Missing Gemini API Key.");
        }

        try {
            const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: promptText }]
                    }]
                })
            });

            if (!response.ok) {
                if (response.status === 429) {
                    throw new Error("Gemini API Quota Exceeded! Please check your billing limits at Google AI Studio.");
                }
                let errorMsg = `HTTP error! status: ${response.status}`;
                try {
                    const errorData = await response.json();
                    if (errorData.error && errorData.error.message) {
                        errorMsg = errorData.error.message;
                    }
                } catch(e) {}
                
                throw new Error(errorMsg);
            }

            const data = await response.json();

            if (data.candidates && data.candidates.length > 0 && data.candidates[0].content) {
                let text = data.candidates[0].content.parts[0].text.trim();
                // Clean up markdown wrapping if present
                if (text.startsWith('```json')) {
                    text = text.replace(/^```json\n?/, '');
                    text = text.replace(/```$/, '');
                } else if (text.startsWith('```html')) {
                    text = text.replace(/^```html\n?/, '');
                    text = text.replace(/```$/, '');
                } else if (text.startsWith('```')) {
                    text = text.replace(/^```\n?/, '');
                    text = text.replace(/```$/, '');
                }
                return text.trim();
            } else {
                throw new Error("Unexpected response structure from Gemini API." + JSON.stringify(data));
            }

        } catch (error) {
            console.error("Gemini API Error:", error);
            alert("Gemini API Error: " + error.message);
            throw error;
        }
    }
}

// Make accessible globally
window.aiService = AIService;
