import google.generativeai as genai
from ..config import settings
import asyncio

class LLMClient:
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel('gemini-pro')
    
    async def generate_response(self, prompt: str, max_tokens: int = 500) -> str:
        """Generate response using Gemini API"""
        try:
            # Run in thread pool to avoid blocking
            response = await asyncio.to_thread(
                self.model.generate_content,
                prompt
            )
            return response.text
        except Exception as e:
            print(f"Error generating response: {e}")
            return "I'm having trouble processing your request right now. Please try again in a moment."
    
    async def generate_structured_response(self, prompt: str, structure_type: str = "json") -> dict:
        """Generate structured response (JSON format)"""
        structured_prompt = f"""
        {prompt}
        
        Please respond in valid {structure_type} format only. No other text.
        """
        
        response = await self.generate_response(structured_prompt, max_tokens=1000)
        
        # Try to parse as JSON
        if structure_type == "json":
            try:
                import json
                # Extract JSON from response
                start = response.find('{')
                end = response.rfind('}') + 1
                if start != -1 and end != 0:
                    json_str = response[start:end]
                    return json.loads(json_str)
            except:
                pass
        
        return {"raw_response": response}
    
    async def analyze_sentiment(self, text: str) -> dict:
        """Analyze sentiment of user input"""
        prompt = f"""
        Analyze the sentiment of this financial query: "{text}"
        
        Return JSON with:
        - sentiment: positive/negative/neutral
        - urgency: low/medium/high
        - topics: list of financial topics mentioned
        """
        
        return await self.generate_structured_response(prompt, "json")