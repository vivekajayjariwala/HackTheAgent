from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import sys
import json
import logging
from datetime import datetime

# Add the current directory to Python path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.quip_service import QuipService
from services.atlas_service import AtlasService
from services.bedrock_service import BedrockService
from services.quip_cedric_integration import QuipCedricIntegrationService

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Initialize services
quip_service = QuipService()
atlas_service = AtlasService()
bedrock_service = BedrockService()
quip_cedric_service = QuipCedricIntegrationService()

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'services': {
            'quip': quip_service.is_available(),
            'atlas': atlas_service.is_available(),
            'bedrock': bedrock_service.is_available(),
            'quip_cedric_integration': quip_cedric_service.is_available()
        }
    })

@app.route('/api/generate-document', methods=['POST'])
def generate_document():
    """Generate body of work document using Quip, Atlas, and Bedrock"""
    try:
        data = request.get_json()
        data_sources = data.get('dataSources', {})
        
        logger.info(f"Starting document generation for: {data_sources.get('fullName', 'Unknown')}")
        
        # Initialize result structure
        result = {
            'summary': '',
            'customerImpactMetrics': {},
            'customerStories': [],
            'thoughtLeadership': [],
            'organizationalCapabilities': '',
            'professionalism': {},
            'feedback': '',
            'goals': [],
            'rawData': {
                'salesforceData': None,
                'marshalData': None,
                'quipData': None
            }
        }
        
        # Step 1: Process Quip documents
        quip_documents = data_sources.get('quipDocuments', [])
        if quip_documents:
            logger.info(f"Processing {len(quip_documents)} Quip documents")
            quip_data = quip_service.process_documents(quip_documents)
            result['rawData']['quipData'] = quip_data
            
            # Log Quip data for debugging
            logger.info(f"Quip data processed: {len(quip_data.get('documents', []))} documents, {quip_data.get('total_word_count', 0)} total words")
            logger.info(f"Quip data keys: {list(quip_data.keys()) if quip_data else 'None'}")
            if quip_data:
                logger.info(f"All text content length: {len(quip_data.get('all_text_content', ''))}")
                logger.info(f"First 300 chars of content: {quip_data.get('all_text_content', '')[:300]}...")
                logger.info(f"Document titles: {quip_data.get('document_titles', [])}")
                logger.info(f"Total sections: {quip_data.get('total_sections', 0)}")
            
            # Generate content from Quip data using Bedrock
            if quip_data and quip_data.get('all_text_content', '').strip():
                logger.info("Generating content from Quip data using Bedrock")
                quip_content = bedrock_service.generate_from_quip_data(
                    quip_data, 
                    data_sources.get('template', 'standard'),
                    data_sources.get('manualInputs', {})
                )
                
                # Log generated content for debugging
                logger.info(f"Generated Quip content keys: {list(quip_content.keys()) if quip_content else 'None'}")
                if quip_content:
                    logger.info(f"Organizational capabilities type: {type(quip_content.get('organizationalCapabilities'))}")
                    logger.info(f"Organizational capabilities content: {repr(quip_content.get('organizationalCapabilities', ''))[:200]}...")
                
                # Merge generated content into result
                if quip_content:
                    # Update summary if generated
                    if quip_content.get('summary'):
                        result['summary'] = quip_content['summary']
                        logger.info("Updated summary from Quip content")
                    
                    # Update customer stories
                    if quip_content.get('customerStories'):
                        result['customerStories'].extend(quip_content['customerStories'])
                        logger.info(f"Added {len(quip_content['customerStories'])} customer stories from Quip")
                    
                    # Update thought leadership
                    if quip_content.get('thoughtLeadership'):
                        result['thoughtLeadership'].extend(quip_content['thoughtLeadership'])
                        logger.info(f"Added {len(quip_content['thoughtLeadership'])} thought leadership activities from Quip")
                    
                    # Update organizational capabilities
                    if quip_content.get('organizationalCapabilities'):
                        org_cap = quip_content['organizationalCapabilities']
                        # Check if the entire response is being returned as a JSON string
                        if isinstance(org_cap, str) and org_cap.strip().startswith('{'):
                            try:
                                # Parse the JSON string and extract just the organizationalCapabilities
                                parsed_json = json.loads(org_cap)
                                if isinstance(parsed_json, dict):
                                    result['organizationalCapabilities'] = parsed_json.get('organizationalCapabilities', '')
                                    # Also update other fields if they exist in the parsed JSON
                                    if parsed_json.get('summary') and not result['summary']:
                                        result['summary'] = parsed_json['summary']
                                    if parsed_json.get('thoughtLeadership'):
                                        result['thoughtLeadership'].extend(parsed_json['thoughtLeadership'])
                                else:
                                    result['organizationalCapabilities'] = ''
                            except json.JSONDecodeError:
                                result['organizationalCapabilities'] = org_cap
                        else:
                            result['organizationalCapabilities'] = org_cap if isinstance(org_cap, str) else str(org_cap)
                        logger.info("Updated organizational capabilities from Quip content")
                    
                    # Update customer impact metrics
                    if quip_content.get('customerImpactMetrics'):
                        quip_metrics = quip_content['customerImpactMetrics']
                        if isinstance(quip_metrics, dict):
                            result['customerImpactMetrics'].update(quip_metrics)
                            logger.info("Updated customer impact metrics from Quip content")
                    
                    # Update professionalism
                    if quip_content.get('professionalism'):
                        quip_prof = quip_content['professionalism']
                        if isinstance(quip_prof, dict):
                            # Merge with existing professionalism data
                            for key, value in quip_prof.items():
                                if value:  # Only add non-empty values
                                    if key not in result['professionalism']:
                                        result['professionalism'][key] = value
                                    else:
                                        # If key exists, append or combine values appropriately
                                        existing = result['professionalism'][key]
                                        if isinstance(existing, list) and isinstance(value, list):
                                            result['professionalism'][key] = existing + value
                                        elif isinstance(existing, str) and isinstance(value, str):
                                            result['professionalism'][key] = f"{existing}; {value}" if existing else value
                                        else:
                                            result['professionalism'][key] = value
                            logger.info("Updated professionalism from Quip content")
                    
                    # Update feedback
                    if quip_content.get('feedback'):
                        feedback = quip_content['feedback']
                        if isinstance(feedback, str) and feedback.strip():
                            result['feedback'] = feedback
                            logger.info("Updated feedback from Quip content")
                    
                    # Update goals
                    if quip_content.get('goals'):
                        quip_goals = quip_content['goals']
                        if isinstance(quip_goals, list):
                            result['goals'].extend(quip_goals)
                            logger.info(f"Added {len(quip_goals)} goals from Quip content")
            else:
                logger.warning("No usable text content found in Quip documents")
        
        # Step 2: Conditionally extract Marshal and Salesforce data if enabled
        enable_automatic_extraction = data_sources.get('enableAutomaticDataExtraction', False)
        
        if enable_automatic_extraction:
            logger.info("Automatically extracting Marshal and Salesforce data using Midway authentication")
            try:
                # Use automatic comprehensive data extraction
                atlas_data = atlas_service.get_automatic_comprehensive_data(
                    date_range=90  # Default to 90 days
                )
                
                if atlas_data.get('salesforce_data'):
                    result['rawData']['salesforceData'] = atlas_data['salesforce_data']
                    # Generate metrics from enhanced Salesforce data
                    metrics = bedrock_service.extract_metrics_from_salesforce(atlas_data['salesforce_data'])
                    result['customerImpactMetrics'].update(metrics)
                    logger.info("Salesforce data processed successfully")
                
                if atlas_data.get('marshal_data'):
                    result['rawData']['marshalData'] = atlas_data['marshal_data']
                    # Generate insights from enhanced Marshal data
                    marshal_content = bedrock_service.generate_from_marshal_data(atlas_data['marshal_data'])
                    if marshal_content.get('summary') and not result['summary']:
                        result['summary'] = marshal_content['summary']
                    if marshal_content.get('organizationalCapabilities'):
                        result['organizationalCapabilities'] = marshal_content['organizationalCapabilities']
                    if marshal_content.get('customerStories'):
                        result['customerStories'].extend(marshal_content['customerStories'])
                    if marshal_content.get('thoughtLeadership'):
                        result['thoughtLeadership'].extend(marshal_content['thoughtLeadership'])
                    logger.info("Marshal data processed successfully")
                
                # Log any errors but continue processing
                if atlas_data.get('errors'):
                    for error in atlas_data['errors']:
                        logger.warning(f"Atlas data extraction warning: {error}")
                        
            except Exception as e:
                logger.warning(f"Automatic Atlas data extraction failed: {str(e)}")
                # Continue with other data sources even if Atlas fails
        else:
            logger.info("Automatic data extraction is disabled - skipping Marshal and Salesforce data")
        
        # Step 3: Generate final summary if not already created
        if not result['summary']:
            logger.info("Generating final summary using Bedrock")
            result['summary'] = bedrock_service.generate_executive_summary(
                result['rawData'],
                data_sources.get('manualInputs', {}),
                data_sources.get('template', 'standard')
            )
        
        logger.info("Document generation completed successfully")
        return jsonify({
            'success': True,
            'document': result
        })
        
    except Exception as e:
        logger.error(f"Document generation failed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/quip/documents', methods=['POST'])
def get_quip_documents():
    """Get Quip document content"""
    try:
        data = request.get_json()
        document_urls = data.get('documentUrls', [])
        
        if not document_urls:
            return jsonify({
                'success': False,
                'error': 'No document URLs provided'
            }), 400
        
        documents = quip_service.get_documents(document_urls)
        
        return jsonify({
            'success': True,
            'documents': documents
        })
        
    except Exception as e:
        logger.error(f"Quip document retrieval failed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/atlas/comprehensive-data', methods=['POST'])
def get_comprehensive_atlas_data():
    """Get comprehensive data from Marshal and Salesforce"""
    try:
        data = request.get_json()
        user_alias = data.get('userAlias', '')
        date_range = data.get('dateRange', 90)
        report_ids = data.get('reportIds', [])
        
        if not user_alias:
            return jsonify({
                'success': False,
                'error': 'User alias is required'
            }), 400
        
        logger.info(f"Fetching comprehensive Atlas data for {user_alias}")
        
        # Get comprehensive data
        atlas_data = atlas_service.get_comprehensive_data(
            user_alias=user_alias,
            date_range=date_range,
            report_ids=report_ids if report_ids else None
        )
        
        return jsonify({
            'success': True,
            'data': atlas_data
        })
        
    except Exception as e:
        logger.error(f"Comprehensive Atlas data retrieval failed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/atlas/test-connection', methods=['POST'])
def test_atlas_connection():
    """Test Atlas service connections"""
    try:
        data = request.get_json()
        test_marshal = data.get('testMarshal', False)
        test_salesforce = data.get('testSalesforce', False)
        user_alias = data.get('userAlias', '')
        
        results = {
            'atlas_available': atlas_service.is_available(),
            'marshal_test': None,
            'salesforce_test': None
        }
        
        if test_marshal and user_alias:
            try:
                # Test Marshal connection with minimal data fetch
                marshal_data = atlas_service.fetch_marshal_data(user_alias, 7)  # Last 7 days
                results['marshal_test'] = {
                    'success': True,
                    'insights_count': marshal_data.get('metrics', {}).get('total_insights', 0),
                    'message': f"Successfully connected to Marshal for {user_alias}"
                }
            except Exception as e:
                results['marshal_test'] = {
                    'success': False,
                    'error': str(e)
                }
        
        if test_salesforce:
            try:
                # Test Salesforce connection
                salesforce_data = atlas_service.fetch_salesforce_data([])  # No reports, just connection test
                results['salesforce_test'] = {
                    'success': True,
                    'opportunities_count': salesforce_data.get('metrics', {}).get('total_opportunities', 0),
                    'activities_count': salesforce_data.get('metrics', {}).get('total_activities', 0),
                    'message': "Successfully connected to Salesforce"
                }
            except Exception as e:
                results['salesforce_test'] = {
                    'success': False,
                    'error': str(e)
                }
        
        return jsonify({
            'success': True,
            'results': results
        })
        
    except Exception as e:
        logger.error(f"Atlas connection test failed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'
    
    logger.info(f"Starting Flask server on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
