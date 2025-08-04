import logging
import json
import re
from typing import Dict, Any, Optional
from atlas_core.connectors import get_connector
from atlas_core.connectors.config import ConnectorConfig
from atlas_core.utils.driver import get_driver

logger = logging.getLogger(__name__)

class CedricService:
    def __init__(self):
        self.config = ConnectorConfig(
            headless=False,
            timeout=120,
            use_cache=True,
            cache_ttl=7200,
            max_retries=3
        )
        self.cedric_connector = None
        self.driver = None
        self._initialize_connector()
    
    def _initialize_connector(self):
        """Initialize Cedric connector"""
        try:
            cedric_class = get_connector("cedric")
            self.cedric_connector = cedric_class(self.config)
            logger.info("Cedric connector initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Cedric connector: {str(e)}")
            self.cedric_connector = None
    
    def is_available(self) -> bool:
        """Check if Cedric service is available"""
        return self.cedric_connector is not None
    
    def analyze_content(self, content: str, markdown_content: str = "") -> Dict[str, Any]:
        """Analyze content using Cedric and extract structured insights"""
        try:
            if not self.driver:
                self.driver = get_driver(self.config)
                self.cedric_connector.set_driver(self.driver)
            
            self.cedric_connector.connect()
            
            # Use markdown content if available, otherwise use regular content
            analysis_content = markdown_content if markdown_content else content
            
            analysis_prompt = f"""
Please analyze the following Quip document content and extract structured information for these four specific fields:

1. **Activity Name**: What is the main activity or event described in this document?
2. **Description**: Provide a comprehensive description of what this activity involves
3. **Impact Metrics**: What are the measurable outcomes, success metrics, or quantifiable impacts mentioned or implied?
4. **Opportunities Influenced/Outcomes**: What opportunities, outcomes, or results are expected from this activity?

Document Content:
{analysis_content}

Please provide your analysis in a structured JSON format with these exact keys:
- activity_name
- description  
- impact_metrics
- opportunities_influenced_outcomes

Make sure each field contains detailed, actionable information extracted from the document.
"""
            
            logger.info("Requesting Cedric analysis...")
            cedric_response = self.cedric_connector.fetch_data(
                operation="ask_to_cedric",
                parameters={
                    "query": analysis_prompt,
                    "use_human_typing": False,
                    "wait_time": 60
                }
            )
            
            logger.info("Cedric analysis completed")
            
            # Extract structured data from response
            structured_data = self._extract_structured_data(cedric_response)
            
            return {
                'cedric_response': cedric_response,
                'structured_data': structured_data,
                'analysis_successful': structured_data is not None
            }
            
        except Exception as e:
            logger.error(f"Cedric analysis failed: {str(e)}")
            return {
                'cedric_response': None,
                'structured_data': None,
                'analysis_successful': False,
                'error': str(e)
            }
        finally:
            try:
                if self.cedric_connector:
                    self.cedric_connector.disconnect()
            except:
                pass
    
    def _extract_structured_data(self, cedric_response: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Extract structured data from Cedric response"""
        try:
            response_text = cedric_response.get('response', '')
            
            if not response_text:
                logger.warning("No response text found in Cedric response")
                return None
            
            # Look for JSON content between ```json and ```
            json_match = re.search(r'```json\s*(\{.*?\})\s*```', response_text, re.DOTALL)
            if json_match:
                try:
                    structured_data = json.loads(json_match.group(1))
                    logger.info(f"Extracted structured data with keys: {list(structured_data.keys())}")
                    return structured_data
                except json.JSONDecodeError as e:
                    logger.error(f"Error parsing JSON from Cedric response: {e}")
            
            # If no JSON found, try to extract key information from text
            logger.warning("No JSON found in Cedric response, attempting text extraction")
            return self._extract_from_text(response_text)
            
        except Exception as e:
            logger.error(f"Error extracting structured data: {str(e)}")
            return None
    
    def _extract_from_text(self, text: str) -> Dict[str, Any]:
        """Extract structured information from plain text response"""
        try:
            # Simple text extraction patterns
            activity_match = re.search(r'activity[_\s]*name[:\s]*([^\n]+)', text, re.IGNORECASE)
            description_match = re.search(r'description[:\s]*([^\n]+(?:\n[^\n]+)*)', text, re.IGNORECASE)
            metrics_match = re.search(r'impact[_\s]*metrics[:\s]*([^\n]+(?:\n[^\n]+)*)', text, re.IGNORECASE)
            outcomes_match = re.search(r'opportunities[_\s]*influenced[_\s]*outcomes[:\s]*([^\n]+(?:\n[^\n]+)*)', text, re.IGNORECASE)
            
            return {
                'activity_name': activity_match.group(1).strip() if activity_match else 'Activity extracted from Quip document',
                'description': description_match.group(1).strip() if description_match else text[:500] + "...",
                'impact_metrics': metrics_match.group(1).strip() if metrics_match else 'Metrics to be determined',
                'opportunities_influenced_outcomes': outcomes_match.group(1).strip() if outcomes_match else 'Outcomes to be measured'
            }
            
        except Exception as e:
            logger.error(f"Error in text extraction: {str(e)}")
            return {
                'activity_name': 'Activity from Quip Document',
                'description': text[:500] + "..." if len(text) > 500 else text,
                'impact_metrics': 'Impact metrics to be determined',
                'opportunities_influenced_outcomes': 'Opportunities and outcomes to be measured'
            }
    
    def __del__(self):
        """Cleanup resources"""
        try:
            if self.driver:
                self.driver.quit()
        except:
            pass