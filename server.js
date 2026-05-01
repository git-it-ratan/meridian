const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenAI } = require('@google/genai');

// Load environment variables from .env file
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Enable CORS so the frontend can communicate with this backend
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// Serve static files from the current directory (HTML, CSS, JS)
app.use(express.static(__dirname));

// Initialize the Gemini API Client
// Note: You must have GOOGLE_API_KEY set in your .env file
const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

// Basic health check route
app.get('/api/health', (req, res) => {
    res.json({ status: 'Backend is running successfully!' });
});

// The route to handle the Role Match generation
app.post('/api/generate-role', async (req, res) => {
    try {
        const { softSkills, hardSkills, personalityTraits, hobbies } = req.body;

        // Construct a prompt for Gemini
        const prompt = `
        You are an expert career counselor AI. 
        A user has taken a self-assessment test with the following scores (higher is better):
        - Soft Skills: ${softSkills}
        - Hard Skills: ${hardSkills}
        - Personality Traits: ${personalityTraits}
        ${hobbies ? `- Hobbies and Passions: ${hobbies}` : ''}

        Based on these scores and their hobbies, recommend ONE best-fit career role.
        Return ONLY a JSON object in this exact format, with no extra text or markdown formatting:
        {
            "role": "Job Title Here",
            "description": "A 2-sentence explanation of why this fits based on their scores."
        }`;

        // Call the Gemini API
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-lite',
            contents: prompt,
        });

        // Parse the JSON response from Gemini
        let rawText = response.text;
        // Clean up formatting just in case Gemini wraps it in markdown code blocks
        rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const result = JSON.parse(rawText);

        res.json(result);

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        res.status(500).json({ error: "Failed to generate role match. Please check server logs." });
    }
});

// The route to handle the Roadmap generation
app.post('/api/generate-roadmap', async (req, res) => {
    try {
        const { role } = req.body;

        const prompt = `
        You are an expert career counselor AI. 
        A user wants to become a "${role}".
        Generate a 4-step learning roadmap for a beginner to achieve this career.
        Return ONLY a JSON array of objects in this exact format, with no extra text or markdown formatting:
        [
            { "step": "1", "title": "Foundation", "description": "Learn X, Y, Z." },
            { "step": "2", "title": "Build Skills", "description": "Do A, B, C." }
        ]
        Keep the descriptions to 1 or 2 sentences max. Exactly 4 steps.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-lite',
            contents: prompt,
        });

        let rawText = response.text;
        
        // Ensure we only parse the JSON array part
        const startIndex = rawText.indexOf('[');
        const endIndex = rawText.lastIndexOf(']');
        
        if (startIndex !== -1 && endIndex !== -1) {
            rawText = rawText.substring(startIndex, endIndex + 1);
        } else {
            // Fallback cleanup
            rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        }
        
        const result = JSON.parse(rawText);
        res.json(result);

    } catch (error) {
        console.error("Error calling Gemini API for roadmap:", error);
        res.status(500).json({ error: error.message || "Failed to generate roadmap." });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
    console.log(`Don't forget to add your GOOGLE_API_KEY to the .env file!`);
});
