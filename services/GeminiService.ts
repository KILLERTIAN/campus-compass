
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Hardcoded context for IIT Delhi - In a real app, this would be indexed for RAG
const CAMPUS_CONTEXT = `
You are the IIT Delhi Campus Assistant. You help students and visitors find rooms and buildings.
Buildings and Rooms:
- LHC (Lectures Hall Complex): Rooms LHC 101-121 (Ground Floor), LHC 201-221 (First Floor).
- Central Library: Ground Floor (Reading Room), First Floor (Textbooks), Second Floor (Journals).
- Admin Block: Room 101 (Registrar), Room 202 (Director's Office), Room 210 (Accounts).
- Bharti Building: Bharti 101 (Common Room), Bharti 201 (CS Lab), Bharti 401 (Seminar Hall).
- Nilgiri Hostel: A-Block Rooms 1-50, B-Block Rooms 51-100.
- SAC (Student Activities Center): Main Hall, Music Room, Gym.

Navigation Logic:
For any room search, guide the user to the nearest road junction (J1-J6) or building entrance.
Road Junctions: Gate -> J1 -> J2 -> J3 (Admin/Bharti) -> J4 (Library/SAC/Dogra) -> J5 (LHC) -> J6 (Nilgiri).

Response Style:
Be polite, helpful, and concise. If the user asks for directions, mention the floor and room number precisely.
`;

export class GeminiService {
    private apiKey: string = ''; // Key would be here

    constructor(apiKey?: string) {
        this.apiKey = apiKey || '';
    }

    async generateResponse(prompt: string, history: { role: 'user' | 'model'; parts: { text: string }[] }[] = []): Promise<string> {
        if (!this.apiKey) {
            // Fallback for demo if no key provided
            return this.mockResponse(prompt);
        }

        try {
            const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [
                        {
                            role: 'user',
                            parts: [{ text: CAMPUS_CONTEXT }]
                        },
                        ...history,
                        {
                            role: 'user',
                            parts: [{ text: prompt }]
                        }
                    ]
                })
            });

            const data = await response.json();
            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            console.error('Gemini API Error:', error);
            return "I'm sorry, I'm having trouble connecting to my brain right now.";
        }
    }

    private mockResponse(prompt: string): string {
        const p = prompt.toLowerCase();
        if (p.includes('lhc') || p.includes('lecture')) return "LHC 121 is on the ground floor. After entering the Main Gate, take the second left at J5 junction. Would you like me to start navigation?";
        if (p.includes('library')) return "The Central Library is straight ahead from the fountain. Textbooks are on the first floor. I can guide you to the entrance.";
        if (p.includes('admin') || p.includes('registrar')) return "The Registrar's office is Room 101 in the Admin Block. It's on the ground floor near junction J3.";
        return "I am your IIT Delhi Assistant. I can help you find rooms in LHC, Admin Block, Bharti Building, and more. What are you looking for today?";
    }
}

export const geminiService = new GeminiService(process.env.EXPO_PUBLIC_GEMINI_API_KEY);
