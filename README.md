# Study Helper - AI Exam Question Generator

A sophisticated AI-powered study assistant that generates accurate exam questions from your uploaded materials using RAG (Retrieval-Augmented Generation) technology.

## Features

### Core Functionality
- **Document Processing**: Upload PDF, DOCX, or TXT files containing study materials
- **Smart Chunking**: Automatically splits documents into semantic chunks with embeddings
- **RAG Pipeline**: Uses vector similarity search to retrieve relevant content
- **Question Generation**: Creates 4 types of questions:
  - Multiple Choice (MCQ)
  - True/False
  - Short Answer
  - Long Answer
- **Difficulty Levels**: Easy, Medium, and Hard
- **Anti-Hallucination**: Strict validation ensures questions come only from your materials

### User Experience
- **Dark Theme**: Professional dark interface (#0A0A0A background, neon green accents)
- **Animated Cursor**: Custom glowing cursor with trail effect
- **Smooth Animations**: Framer Motion powered transitions and effects
- **Responsive Design**: Works seamlessly on desktop and tablet
- **Real-time Chat**: Interactive chat interface for question generation

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- Framer Motion (animations)
- React Dropzone (file upload)
- React Markdown (content rendering)
- Lucide React (icons)

### Backend
- Supabase (PostgreSQL + pgvector)
- Supabase Edge Functions (serverless)
- OpenAI API (embeddings + GPT-4)

## Setup Instructions

### Prerequisites
1. A Supabase account and project
2. An OpenAI API key

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Supabase Configuration

The database schema has been automatically created with the following tables:
- `documents` - Stores uploaded files and extracted text
- `chunks` - Stores text chunks with embeddings (vector search)
- `syllabi` - Stores course structure (optional)
- `question_cache` - Caches generated questions for performance

Three Edge Functions are deployed:
1. `process-document` - Handles file upload and embedding generation
2. `generate-questions` - RAG pipeline for question generation
3. `manage-documents` - Document CRUD operations

### Configure OpenAI API Key

Set the OpenAI API key as a Supabase secret:

```bash
supabase secrets set OPENAI_API_KEY=your_openai_api_key
```

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## How to Use

### 1. Upload Study Materials
- Click the "Upload" tab in the sidebar
- Drag and drop files or click to select
- Supported formats: PDF, DOCX, TXT
- Wait for processing (embeddings are generated automatically)

### 2. Generate Questions
- Switch to the chat interface
- Type a natural language request, such as:
  - "Give me 3 easy MCQs on Chapter 2"
  - "Generate 2 hard long answer questions about neural networks"
  - "Create 5 medium true/false questions"

### 3. Review Questions
- Questions appear as interactive cards
- Click options to select your answer
- Click "Reveal Answer" to see the correct answer and explanation
- All answers are verified against your source material

## RAG Accuracy Features

### How We Prevent Hallucinations

1. **Strict Context Constraint**: The LLM is explicitly instructed to use ONLY the retrieved chunks
2. **Vector Search**: Semantic search finds the most relevant content for each query
3. **Validation Layer**: After generation, questions are validated:
   - MCQ correct answers must appear in source text
   - True/False statements must be verifiable
   - Explanations must be from the source material
4. **Error Handling**: If validation fails, the system responds with "Insufficient material"
5. **Caching**: Identical requests return cached results for consistency

## Custom Features

### Animated Cursor
- Glowing neon green cursor follows your mouse
- Trail effect with fading dots
- Changes size and color on hover over interactive elements
- Disabled on mobile devices

### Dark Theme
- Background: `#0A0A0A`
- Cards: `#1E1E1E`
- Accent: `#39ff14` (neon green)
- Custom scrollbars
- Hover effects with glow

### Animations
- Page load transitions
- Message bubbles fade in with stagger
- Cards scale on hover
- Button interactions
- Loading spinners
- Reveal animations for answers

## Architecture

### Document Processing Flow
1. User uploads file
2. Text extraction (client-side)
3. Send to Edge Function `process-document`
4. Text chunked into ~500 token segments
5. Each chunk embedded via OpenAI API
6. Chunks + embeddings stored in PostgreSQL with pgvector

### Question Generation Flow
1. User sends query
2. Query embedded via OpenAI API
3. Vector similarity search retrieves top 5 chunks
4. Context + query sent to GPT-4
5. LLM generates questions in JSON format
6. Validation checks each question
7. Valid questions cached and returned

## Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel/Netlify

1. Connect your repository
2. Set environment variables
3. Build command: `npm run build`
4. Output directory: `dist`

## Troubleshooting

### "No relevant content found"
- Ensure you've uploaded study materials
- Check that your query relates to the uploaded content

### "Insufficient material"
- The uploaded content doesn't contain enough information
- Try uploading more comprehensive materials

### Cursor not showing
- Check that `cursor: none` is applied to body in CSS
- Verify AnimatedCursor component is rendered

## Future Enhancements

- Syllabus parsing and structured navigation
- Question difficulty auto-detection
- Export questions to PDF
- Multi-language support
- Question regeneration with variations
- Study session history

## License

MIT

## Credits

Built with modern web technologies and AI for accurate, material-based exam preparation.
