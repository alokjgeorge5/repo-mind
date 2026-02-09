
import os
import base64
import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from google.genai import Client, types

router = APIRouter()
client = Client(api_key=os.environ.get("API_KEY"))

class VisionRequest(BaseModel):
    image: str

class BuilderRequest(BaseModel):
    design: dict

@router.post("/vision/analyze")
async def analyze_vision(request: VisionRequest):
    image_data = request.image
    # Remove data URL prefix
    base64_data = image_data.split(',')[1] if ',' in image_data else image_data
    image_bytes = base64.b64decode(base64_data)
    
    # Use Gemini Vision
    try:
        response = await client.aio.models.generate_content(
            model='gemini-3-flash-preview',
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type='image/jpeg'),
                types.Part.from_text(text='''Analyze this UI wireframe/sketch.
                Return JSON with:
                - components: array of UI elements you see
                - backendNeeds: array of backend services needed
                - summary: one sentence description
                ''')
            ],
            config=types.GenerateContentConfig(
                response_mime_type='application/json',
                temperature=0.3
            )
        )
        return json.loads(response.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/builder/generate")
async def generate_starter_kit(request: BuilderRequest):
    design = request.design
    context = f"Concept: {design.get('concept')}. Stack: {', '.join([c.get('tool') for c in design.get('components', [])])}"
    
    files_to_generate = [
        {'name': 'package.json', 'purpose': 'Dependency management', 'stack': 'Node.js/JSON'},
        {'name': 'README.md', 'purpose': 'Documentation and setup', 'stack': 'Markdown'},
        {'name': 'App.tsx', 'purpose': 'Main entry component structure', 'stack': 'React/TypeScript'}
    ]
    
    generated_files = []
    
    for file_req in files_to_generate:
        # 1. Generate
        gen_response = await client.aio.models.generate_content(
            model='gemini-3-flash-preview',
            contents=f"Project Context: {context}\n\nTask: Generate the file '{file_req['name']}'.\nPurpose: {file_req['purpose']}\nTech Stack: {file_req['stack']}\n\nReturn only the raw code content.",
            config=types.GenerateContentConfig(
                system_instruction="You are a Senior Developer. Return only code."
            )
        )
        content = gen_response.text.replace("```json", "").replace("```markdown", "").replace("```tsx", "").replace("```", "").strip()
        
        # 2. Verify (Simplified for backend demo)
        verify_response = await client.aio.models.generate_content(
            model='gemini-3-flash-preview',
            contents=f"File: {file_req['name']}\nCode:\n{content}\n\nReview this code. Is it valid? Return 'CORRECT' or issues.",
            config=types.GenerateContentConfig(
                system_instruction="You are a Code Reviewer."
            )
        )
        
        status = 'verified' if 'CORRECT' in verify_response.text else 'fixed'
        
        generated_files.append({
            'name': file_req['name'],
            'language': file_req['stack'].split('/')[1].lower() if '/' in file_req['stack'] else 'text',
            'content': content,
            'status': status
        })
        
    return generated_files
