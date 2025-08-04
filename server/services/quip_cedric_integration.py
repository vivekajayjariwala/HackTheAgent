import logging
import json
import re
from pathlib import Path
from typing import Dict, Any, Optional
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

class QuipCedricIntegrationService:
    def __init__(self):
        self.workflow_path = Path("/atlas/quip-cedric-summary")
        self.data_path = self.workflow_path / "data"
    
    def is_available(self) -> bool:
        """Check if the workflow data is available"""
        return (self.workflow_path.exists() and 
                self.data_path.exists())
    
    def get_quip_content(self) -> Optional[Dict[str, Any]]:
        """Get the extracted Quip content from step1"""
        try:
            step1_file = self.data_path / "step1" / "quip_content.json"
            if not step1_file.exists():
                logger.warning(f"Step1 data not found: {step1_file}")
                return None
            
            with open(step1_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            logger.info(f"Loaded Quip content from step1: {step1_file}")
            return data
            
        except Exception as e:
            logger.error(f"Error loading Quip content: {str(e)}")
            return None
    
    def get_cedric_analysis(self) -> Optional[Dict[str, Any]]:
        """Get the Cedric analysis from step2"""
        try:
            step2_file = self.data_path / "step2" / "cedric_analysis.json"
            if not step2_file.exists():
                logger.warning(f"Step2 data not found: {step2_file}")
                return None
            
            with open(step2_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            logger.info(f"Loaded Cedric analysis from step2: {step2_file}")
            return data
            
        except Exception as e:
            logger.error(f"Error loading Cedric analysis: {str(e)}")
            return None
    
    def get_html_report(self) -> Optional[str]:
        """Get the generated HTML report from step3"""
        try:
            step3_file = self.data_path / "step3" / "my-first-quip-report.html"
            if not step3_file.exists():
                logger.warning(f"Step3 data not found: {step3_file}")
                return None
            
            with open(step3_file, 'r', encoding='utf-8') as f:
                html_content = f.read()
            
            logger.info(f"Loaded HTML report from step3: {step3_file}")
            return html_content
            
        except Exception as e:
            logger.error(f"Error loading HTML report: {str(e)}")
            return None
    
    def extract_structured_data_from_cedric(self, cedric_analysis: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Extract structured data from Cedric response"""
        try:
            cedric_response = cedric_analysis.get('cedric_response', {}).get('response', '')
            
            if not cedric_response:
                logger.warning("No Cedric response found")
                return None
            
            # Look for JSON content between ```json and ```
            json_match = re.search(r'```json\s*(\{.*?\})\s*```', cedric_response, re.DOTALL)
            if json_match:
                try:
                    structured_data = json.loads(json_match.group(1))
                    logger.info(f"Extracted structured data with keys: {list(structured_data.keys())}")
                    return structured_data
                except json.JSONDecodeError as e:
                    logger.error(f"Error parsing JSON from Cedric response: {e}")
            
            # If no JSON found, try to extract key information from text
            logger.warning("No JSON found in Cedric response, attempting text extraction")
            return self._extract_from_text(cedric_response)
            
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
    
    def get_integrated_content(self) -> Dict[str, Any]:
        """Get all integrated content from the workflow"""
        try:
            result = {
                'quip_content': None,
                'cedric_analysis': None,
                'structured_data': None,
                'html_report': None,
                'integration_status': 'success'
            }
            
            # Get Quip content
            quip_content = self.get_quip_content()
            if quip_content:
                result['quip_content'] = quip_content
                logger.info("✓ Quip content loaded")
            else:
                logger.warning("✗ Quip content not available")
            
            # Get Cedric analysis
            cedric_analysis = self.get_cedric_analysis()
            if cedric_analysis:
                result['cedric_analysis'] = cedric_analysis
                logger.info("✓ Cedric analysis loaded")
                
                # Extract structured data
                structured_data = self.extract_structured_data_from_cedric(cedric_analysis)
                if structured_data:
                    result['structured_data'] = structured_data
                    logger.info("✓ Structured data extracted")
                else:
                    logger.warning("✗ Could not extract structured data")
            else:
                logger.warning("✗ Cedric analysis not available")
            
            # Get HTML report
            html_report = self.get_html_report()
            if html_report:
                result['html_report'] = html_report
                logger.info("✓ HTML report loaded")
            else:
                logger.warning("✗ HTML report not available")
            
            return result
            
        except Exception as e:
            logger.error(f"Error getting integrated content: {str(e)}")
            return {
                'integration_status': 'error',
                'error': str(e)
            }
    
    def convert_to_body_of_work_format(self, integrated_content: Dict[str, Any]) -> Dict[str, Any]:
        """Convert the integrated content to body of work format"""
        try:
            structured_data = integrated_content.get('structured_data', {})
            quip_content = integrated_content.get('quip_content', {})
            
            if not structured_data:
                logger.warning("No structured data available for conversion")
                return {}
            
            # Extract document info
            document_url = quip_content.get('url', 'Unknown Quip Document')
            document_title = quip_content.get('content', {}).get('thread', {}).get('title', 'Quip Document')
            
            # Convert to body of work format
            body_of_work_content = {
                'summary': f"Based on analysis of the Quip document '{document_title}', this represents a significant contribution to organizational capabilities and thought leadership. {structured_data.get('description', '')[:200]}...",
                
                'customerStories': [
                    {
                        'id': 'quip_derived_1',
                        'customerName': 'Project/Initiative from Quip Document',
                        'situation': f"Activity: {structured_data.get('activity_name', 'Unknown Activity')}",
                        'taskAction': structured_data.get('description', 'No description available'),
                        'result': structured_data.get('opportunities_influenced_outcomes', 'Outcomes to be measured'),
                        'customerImpact': structured_data.get('impact_metrics', 'Impact metrics to be determined'),
                        'cloudImpact': 'Strategic value through documentation and knowledge sharing',
                        'opportunities': structured_data.get('opportunities_influenced_outcomes', 'Future opportunities identified')
                    }
                ] if structured_data.get('activity_name') else [],
                
                'thoughtLeadership': [
                    {
                        'id': 'quip_thought_1',
                        'description': f"Documentation and analysis: {structured_data.get('activity_name', 'Quip Document Analysis')}",
                        'impactMetrics': structured_data.get('impact_metrics', 'Impact metrics documented in Quip'),
                        'artifacts': f"Quip document: {document_url}",
                        'averageCSAT': 'N/A - Internal Documentation',
                        'opportunitiesInfluenced': structured_data.get('opportunities_influenced_outcomes', 'Strategic planning and execution')
                    }
                ] if structured_data.get('activity_name') else [],
                
                'organizationalCapabilities': f"""
**Documentation and Knowledge Management:**
{structured_data.get('description', 'Comprehensive documentation and analysis conducted through Quip collaboration platform.')}

**Strategic Planning and Analysis:**
Activity: {structured_data.get('activity_name', 'Strategic initiative documented in Quip')}

**Impact and Outcomes:**
{structured_data.get('impact_metrics', 'Measurable impact through systematic documentation and analysis.')}

**Future Opportunities:**
{structured_data.get('opportunities_influenced_outcomes', 'Identified opportunities for continued organizational improvement and strategic execution.')}
""".strip()
            }
            
            logger.info("Successfully converted integrated content to body of work format")
            return body_of_work_content
            
        except Exception as e:
            logger.error(f"Error converting to body of work format: {str(e)}")
            return {}
