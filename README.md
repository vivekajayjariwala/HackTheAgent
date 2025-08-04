# SA Body of Work Generator

A comprehensive full-stack application that automates the generation of promotion documentation for Solutions Architects (SAs) by integrating with multiple data sources including Quip, Salesforce, Marshal, and AI services.

## 🚀 Overview

The SA Body of Work Generator streamlines the process of creating detailed promotion packages by:

- **Automatically extracting content** from Quip documents using Atlas Core
- **Fetching customer engagement data** from Salesforce and Marshal
- **Generating structured content** using AI services 
- **Providing a modern web interface** for document generation and management
- **Supporting multiple templates** for different promotion levels

## 🏗️ Architecture

This project follows a modern full-stack architecture:

```
├── client/                # Next.js 15 frontend application
│   ├── app/               # App router pages and layouts
│   ├── components/        # Reusable UI components
│   ├── contexts/          # React contexts for state management
│   ├── hooks/             # Custom React hooks
│   └── lib/               # Utility functions and configurations
└── server/                # Flask backend API
    ├── services/          # Business logic services
    └── app.py            # Main Flask application
```

## ✨ Features

### Frontend (Next.js)
- **Modern UI/UX**: Built with Tailwind CSS and Radix UI components
- **Real-time Progress Tracking**: Live updates during document generation
- **Document Preview**: Rich preview of generated content
- **PDF Export**: Download generated documents as PDF
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Dark/Light Theme**: Theme switching capability

### Backend (Flask)
- **RESTful API**: Clean API endpoints for frontend integration
- **Multi-Source Integration**: Quip, Salesforce, Marshal, and AI services
- **AI-Powered Content Generation**: Automated content creation using AI services
- **Error Handling**: Comprehensive error handling and logging
- **Health Monitoring**: Service health checks and status endpoints

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI
- **State Management**: React Context + Hooks
- **HTTP Client**: Axios
- **PDF Generation**: jsPDF
- **Charts**: Recharts

### Backend
- **Framework**: Flask 3.0
- **Language**: Python 3.8+
- **Cloud Integration**: boto3
- **Web Scraping**: BeautifulSoup4, lxml
- **Text Processing**: html2text, markdown
- **CORS**: flask-cors

### External Services
- **AI Services**: AI content generation
- **Atlas Core**: Quip integration and automation
- **Salesforce**: Customer engagement data
- **Marshal**: Personal insights and achievements
- **Quip**: Document content extraction

## 📋 Prerequisites

Before running this application, ensure you have:

- **Node.js 18+** and **npm/yarn/pnpm**
- **Python 3.8+** and **pip**
- **Cloud CLI** configured with appropriate credentials
- Access to **Atlas Core** 
- Access to **AI services**
- **Quip access** through Atlas Core
- **Salesforce** and **Marshal** access (if using automatic data extraction)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd HackTheAgent
```

### 2. Backend Setup

```bash
cd server

# Install Python dependencies
pip install -r requirements.txt

# Install Atlas Core

# For GitFarm users:
pip install git+ssh://git.example.com/pkg/atlas-core

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run the Flask server
python app.py
```

The backend will start on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Run the development server
npm run dev
```

The frontend will start on `http://localhost:3000`

### 4. Access the Application

Open [http://localhost:3000](http://localhost:3000) in your browser to access the application.

### 5. Environment Configuration

Set up environment variables for the frontend:

```bash
# In client directory, create .env.local
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## 📖 Usage

### 1. Configure Data Sources
- Enter your basic information (name, body of work, year)
- Select a template (standard, senior, principal)
- Add Quip document URLs for content extraction
- Configure manual inputs (certifications, awards, etc.)

### 2. Generate Document
- Click "Generate Document" to start the process
- Monitor real-time progress as the system:
  - Extracts content from Quip documents
  - Fetches data from Salesforce/Marshal (if enabled)
  - Generates AI-powered content using AI services
  - Compiles the final document

### 3. Review and Export
- Preview the generated document in the web interface
- Download as PDF for submission
- Make manual adjustments if needed

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `server/` directory:

```env
FLASK_ENV=development
DEBUG=True
PORT=5000
CLOUD_REGION=us-east-1
CLOUD_PROFILE=default
LOG_LEVEL=INFO
```

### Cloud Configuration

Ensure your cloud credentials are properly configured:

```bash
aws configure
# or
aws configure --profile your-profile
```

For Atlas Core access, you may need to run:
```bash
mwinit -f  # For Midway authentication
```

## 📚 API Documentation

### Health Check
```http
GET /health
```

### Generate Document
```http
POST /api/generate-document
Content-Type: application/json

{
  "dataSources": {
    "fullName": "John Doe",
    "bodyOfWork": "Senior SA Promotion",
    "year": "2025",
    "template": "senior",
    "quipDocuments": [
      {
        "id": "1",
        "url": "https://company.quip.com/doc123",
        "title": "Customer Success Stories",
        "description": "Documentation of major customer wins"
      }
    ],
    "manualInputs": {
      "certifications": ["Cloud Solutions Architect Professional"],
      "excellenceAwards": ["Customer Obsession Q2 2024"],
      "speakingEngagements": "5 presentations, avg CSAT 4.8/5",
      "additionalContext": "Led major cloud migration project"
    }
  }
}
```

### Validate Quip URL
```http
POST /api/quip/validate
Content-Type: application/json

{
  "url": "https://company.quip.com/doc123"
}
```

## 🧪 Development

### Running in Development Mode

**Backend:**
```bash
cd server
export FLASK_ENV=development
export DEBUG=True
python app.py
```

**Frontend:**
```bash
cd client
npm run dev
```

### Testing

**Backend Health Check:**
```bash
curl http://localhost:5000/health
```

**Frontend Environment Variables:**
```bash
# .env.local in client directory
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

**Frontend Linting:**
```bash
cd client
npm run lint
```

### Building for Production

**Frontend:**
```bash
cd client
npm run build
npm start
```

**Backend:**
```bash
cd server
# Use a production WSGI server like Gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## 🐛 Troubleshooting

### Common Issues

1. **Atlas Core Import Errors**
   - Ensure Atlas Core is properly installed
   - Check Python path and virtual environment
   - Verify internal cloud access permissions

2. **Authentication Failures**
   - Run `mwinit -f` for Midway authentication
   - Verify cloud credentials are configured correctly

3. **AI Service Access Issues**
   - Ensure proper cloud permissions for AI services
   - Check region configuration
   - Verify AI model access

4. **Quip Connection Issues**
   - Verify Quip URLs are accessible
   - Check network connectivity and authentication
   - Ensure Atlas Core is properly configured

5. **Frontend Build Issues**
   - Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
   - Check Node.js version compatibility
   - Verify TypeScript configuration

### Logging

The backend uses Python's logging module. Set `LOG_LEVEL` environment variable to control verbosity:
- `DEBUG`: Detailed debugging information
- `INFO`: General information (default)
- `WARNING`: Warning messages only
- `ERROR`: Error messages only

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

### Development Guidelines

- Follow TypeScript best practices for frontend code
- Use Python PEP 8 style guide for backend code
- Add appropriate error handling and logging
- Include tests for new features
- Update documentation as needed

## 🆘 Support

For support and questions:

1. Check the troubleshooting section above
2. Review the individual README files in `client/` and `server/` directories
