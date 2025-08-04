# SA Body of Work Generator

This Flask server provides the backend API for the SA Promotion Body of Work Generator, integrating with Quip, Atlas Core, and AI services to automatically generate comprehensive promotion documentation.

## Features

- **Quip Integration**: Extract content from Quip documents using Atlas Core
- **Salesforce Integration**: Fetch customer engagement data and metrics
- **Marshal Integration**: Extract personal insights and achievements
- **AI Content Generation**: Use AI services to generate structured body of work content
- **RESTful API**: Clean API endpoints for frontend integration

## Setup

### Prerequisites

- Python 3.8+
- Cloud CLI configured with appropriate credentials
- Access to Atlas Core
- Access to AI services
- Quip access through Atlas Core

### Installation

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Install Atlas Core**

4. **Run the Server**
   ```bash
   python app.py
   ```

The server will start on `http://localhost:5000`

**Note:** The frontend expects the backend to be available at the URL specified in the `NEXT_PUBLIC_BACKEND_URL` environment variable.

## API Endpoints

### Health Check
```
GET /health
```
Returns server health status and service availability.

### Generate Document
```
POST /api/generate-document
```
Generate body of work document from configured data sources.

**Request Body:**
```json
{
  "dataSources": {
    "fullName": "John Doe",
    "bodyOfWork": "Senior SA Promotion",
    "year": "2025",
    "template": "senior",
    "salesforceReports": ["report_id_1", "report_id_2"],
    "marshalLogin": "jdoe",
    "marshalDateRange": 90,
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

### Get Quip Documents
```
POST /api/quip/documents
```
Retrieve content from Quip documents.

### Validate Quip URL
```
POST /api/quip/validate
```
Validate if a URL is a valid Quip document.

## Services

### QuipService
- Connects to Quip using Atlas Core
- Extracts document content and structure
- Processes HTML content to text and sections

### AtlasService
- Manages Salesforce and Marshal connectors
- Fetches data from configured sources
- Handles authentication and connection management

### BedrockService
- Integrates with AI services for content generation
- Generates structured body of work content
- Creates executive summaries and customer stories

## Configuration

### Environment Variables

- `FLASK_ENV`: Development/production environment
- `DEBUG`: Enable debug mode
- `PORT`: Server port (default: 5000)
- `CLOUD_REGION`: Cloud region for AI services
- `CLOUD_PROFILE`: Cloud profile to use
- `LOG_LEVEL`: Logging level

### Atlas Core Configuration

The server uses Atlas Core with the following configuration:
- Headless browser mode for automation
- 2-hour cache TTL for performance
- 3 retry attempts for reliability
- 120-second timeout for operations

## Development

### Running in Development Mode
```bash
export FLASK_ENV=development
export DEBUG=True
python app.py
```

### Testing
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test document generation (requires valid data)
curl -X POST http://localhost:5000/api/generate-document \
  -H "Content-Type: application/json" \
  -d @test_data.json
```

## Deployment

For production deployment:

1. Set environment variables appropriately
2. Use a production WSGI server (e.g., Gunicorn)
3. Configure proper logging
4. Set up monitoring and health checks

## Troubleshooting

### Common Issues

1. **Atlas Core Import Errors**
   - Ensure Atlas Core is properly installed
   - Check Python path and virtual environment

2. **Authentication Failures**
   - Run `mwinit -f` for Midway authentication
   - Verify cloud credentials are configured

3. **AI Service Access Issues**
   - Ensure proper cloud permissions for AI services
   - Check region configuration

4. **Quip Connection Issues**
   - Verify Quip URLs are accessible
   - Check network connectivity and authentication

### Logging

The server uses Python's logging module. Set `LOG_LEVEL` environment variable to control verbosity:
- `DEBUG`: Detailed debugging information
- `INFO`: General information (default)
- `WARNING`: Warning messages only
- `ERROR`: Error messages only
