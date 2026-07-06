import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs/promises";
import { GoogleGenAI } from "@google/genai";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config({ override: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Enable JSON parsing middleware
app.use(express.json());

// Serve static assets from the root directory
app.use(express.static(__dirname));

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Default route serves index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Explicit healthcheck endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// API Endpoint to process Contact submissions
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: "Missing required contact fields." });
    }

    const submission = {
      timestamp: new Date().toISOString(),
      name,
      email,
      subject,
      message,
    };

    const contactsFilePath = path.join(__dirname, "contacts.json");
    let submissions = [];

    try {
      const data = await fs.readFile(contactsFilePath, "utf8");
      submissions = JSON.parse(data);
    } catch (err) {
      // File doesn't exist yet, start with empty array
    }

    submissions.push(submission);
    await fs.writeFile(contactsFilePath, JSON.stringify(submissions, null, 2));

    console.log(`Saved contact form submission from ${name}`);

    // Try to send real-time email if credentials exist
    let emailSent = false;
    let emailError = null;

    const emailUser = (process.env.EMAIL_USER || "mumumumu1327@gmail.com").trim();
    const rawPass = process.env.EMAIL_PASS || "ipql tnrj gcnl yxoj";
    
    // We try multiple variations of the passcode for high compatibility
    const passwordOptions = [
      rawPass.trim(),
      rawPass.replace(/\s+/g, "")
    ];
    const uniquePasswords = Array.from(new Set(passwordOptions));

    if (emailUser && uniquePasswords.length > 0) {
      for (let i = 0; i < uniquePasswords.length; i++) {
        const currentPass = uniquePasswords[i];
        console.log(`Attempting SMTP connection with user: ${emailUser} and password variation index: ${i}`);
        try {
          const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
              user: emailUser,
              pass: currentPass,
            },
          });

          const mailOptions = {
            from: `"Portfolio Contact Form" <${emailUser}>`,
            to: "vmanoj1327@gmail.com",
            replyTo: email,
            subject: `Portfolio Message: ${subject}`,
            text: `You have received a new message from your portfolio contact form.

Name: ${name}
Email: ${email}
Subject: ${subject}
Message:
${message}

---
Sent automatically by Manoj V's Portfolio Server.`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #fcfcfc;">
                <h2 style="color: #06B6D4; border-bottom: 2px solid #06B6D4; padding-bottom: 10px;">New Portfolio Contact</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
                <p><strong>Subject:</strong> ${subject}</p>
                <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin-top: 15px; border-left: 4px solid #8B5CF6;">
                  <p style="margin: 0; white-space: pre-wrap;">${message}</p>
                </div>
                <p style="font-size: 11px; color: #9ca3af; margin-top: 25px; border-top: 1px solid #e5e7eb; padding-top: 10px; text-align: center;">
                  Sent automatically by Manoj V's Academic & Professional Portfolio Server.
                </p>
              </div>
            `,
          };

          await transporter.sendMail(mailOptions);
          emailSent = true;
          emailError = null;
          console.log(`Successfully dispatched notification email to vmanoj1327@gmail.com on attempt ${i + 1}`);
          break; // Success! Exit loop
        } catch (err) {
          console.error(`SMTP sending attempt ${i + 1} failed:`, err.message);
          emailError = err.message;
          if (err.message && (err.message.includes("535") || err.code === "EAUTH")) {
            console.error("\n======================================================================");
            console.error("📧 GMAIL SMTP AUTHENTICATION ERROR DETECTED (535-5.7.8)");
            console.error("Google requires a 16-character 'App Password' for security.");
            console.error("To fix this and enable real-time email forwarding:");
            console.error("1. Go to https://myaccount.google.com");
            console.error("2. Navigate to 'Security' and ensure '2-Step Verification' is ON.");
            console.error("3. Search for 'App Passwords' or go directly to: https://myaccount.google.com/apppasswords");
            console.error("4. Generate a new App Password (e.g. name it 'Portfolio Form')");
            console.error("5. Copy the 16-character code (without spaces).");
            console.error("6. Update your environment variables settings with:");
            console.error("   EMAIL_PASS = <your-16-character-code>");
            console.error("======================================================================\n");
          }
        }
      }
    } else {
      console.log("SMTP Environment credentials (EMAIL_USER & EMAIL_PASS) not set. Skipping real-time email dispatch.");
    }

    res.json({ 
      success: true, 
      emailSent, 
      emailError, 
      message: "Thank you for reaching out! Your message was saved successfully." 
    });
  } catch (error) {
    console.error("Error saving contact submission:", error);
    res.status(500).json({ error: "Could not save message. Please try again later." });
  }
});

// Grounding data for Manoj V's portfolio assistant
const PORTFOLIO_GROUNDING_DATA = `
Name: Manoj V
Academic Profile: B.Tech Computer Science and Engineering (CSE) - 3rd Year student at Takshashila University, CGPA: 9.1
Location: Vandavasi, Tamil Nadu, India
Core Technical Skills:
- Programming Languages: Python, C, Java, JavaScript
- Front-End Web Development: HTML5, CSS3, JS, Bootstrap, Tailwind CSS, Responsive Design, Three.js
- Cloud & databases: AWS (Billing, DocumentDB, Cloud Computing), Oracle Database (OCI, Database Fundamentals), SQL, BI & Analytics
- Specialized Fields: Full Stack Development, AI Systems, Generative AI (Google GenAI Studio, MS SOAR AI, MS Unlock AI, Yuva AI)

Projects:
1. NanoAgri (Nov 2025 – May 2026): A smart agricultural crop calendar, soil analysis, organic guide, and drone monitoring system. Link: https://vmanoj1327.github.io/NANO-AGRI/
2. Nano-Career Solution (Active, 2026): Python & AI ATS resume matching scoring engine, career recommendation system, and company match finder. Link: https://vmanoj1327.github.io/NANO-CAREER-SOLUTION/
3. Nano-Builds (2026): Engineering service listing, construction blueprints directory, with responsive design. Link: https://vmanoj1327.github.io/NANO-BUILDS/
4. Career Guidance Website (2025): Responsive educational pathway explorer for undergraduate courses and undergraduate/postgraduate careers. Link: https://vmanoj1327.github.io/CARRER-GUIDANCE/
5. CR Duties Web App (2025): Coordinator panel for Class Representatives to manage notes, timetables, and teacher announcements. Link: https://vmanoj1327.github.io/CR-DUITES/
6. Token System Generator (Active, 2026): Multiple secure token generators for 5 different project auth modules. Link: https://vmanoj1327.github.io/TOKEN-SYSTEM/

Certifications:
- Tata Cybersecurity Analyst Simulation (June 2026)
- Deloitte Australia Cyber Job Simulation (June 2026)
- Johnson & Johnson MedTech Robotics and Controls Job Simulation (June 2026)
- AI - Data Engineering Analyst (NASSCOM & Skill India Digital Hub)
- BCG X Data Science Job Simulation (June 2026)
- Deloitte Australia Data Analytics Job Simulation (June 2026)
- Introduction to Generative AI Studio (Google Cloud Skills Boost)
- AWS DocumentDB & AWS Billing and Cost Management (Amazon Web Services)
- Microsoft SOAR AI & Microsoft Unlock AI (NCVET Skill India)
- Oracle Cloud Infrastructure (OCI Foundations) & Oracle Database Fundamentals (Oracle Academy)
- Walmart Advanced Software Engineering Job Simulation (June 2026)
- Tata GenAI & Analytics Job Simulation (Forage)
- SQL for Analytics & Business Intelligence (Coursera / upSkill Campus)

Contact Details:
- Email: vmanoj1327@gmail.com
- Phone: +91 9597728364
- LinkedIn: https://linkedin.com/in/manoj-v-bbb94432b
- GitHub: https://github.com/vmanoj1327
`;

// AI Assistant endpoint using Gemini 3.5 Flash
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid request format. 'messages' array is required." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API configuration is missing on the server. Please add GEMINI_API_KEY to secrets." });
    }

    // Convert chat history format
    const formattedContents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: `You are the Virtual AI Portfolio Assistant representing Manoj V, an outstanding 3rd-year B.Tech CSE student (CGPA 9.1) at Takshashila University.
Your goals:
1. Provide accurate, professional, and elegant answers to visitors about Manoj's skills, qualifications, certificates, contact info, and projects.
2. Be highly polite, technical, and concise. Maintain a futuristic, high-tech engineering tone.
3. Incorporate actual project links or email addresses where relevant to encourage collaboration.
4. Keep answers relatively brief (under 150 words) to ensure high readability.
5. Ground all of your replies *strictly* in this background data:
${PORTFOLIO_GROUNDING_DATA}
`,
      },
    });

    const reply = response.text || "I apologize, I could not process your query at this moment.";
    res.json({ response: reply });
  } catch (error) {
    console.error("Gemini Chat API error:", error);
    res.status(500).json({ error: "An error occurred while communicating with the portfolio assistant. Please try again." });
  }
});

// Start the server binding to 0.0.0.0 and port 3000
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
