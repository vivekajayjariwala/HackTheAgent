import logging
import json
import re
from typing import Dict, Any, List, Optional
import boto3
from botocore.exceptions import ClientError

logger = logging.getLogger(__name__)

class BedrockService:
    def __init__(self):
        self.bedrock_client = None
        self.model_id = "anthropic.claude-3-sonnet-20240229-v1:0"
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize Bedrock client"""
        try:
            self.bedrock_client = boto3.client('bedrock-runtime', region_name='us-east-1')
            logger.info("Bedrock client initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Bedrock client: {str(e)}")
            self.bedrock_client = None
    
    def is_available(self) -> bool:
        """Check if Bedrock service is available"""
        return self.bedrock_client is not None
    
    def _invoke_model(self, prompt: str, max_tokens: int = 4000) -> Optional[str]:
        """Invoke Bedrock model with prompt"""
        if not self.bedrock_client:
            logger.error("Bedrock client not available")
            return None
        
        try:
            body = {
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": max_tokens,
                "messages": [
                    {
                        "role": "user",
                        "content": prompt
                    }
                ]
            }
            
            response = self.bedrock_client.invoke_model(
                modelId=self.model_id,
                body=json.dumps(body)
            )
            
            response_body = json.loads(response['body'].read())
            return response_body['content'][0]['text']
            
        except ClientError as e:
            logger.error(f"Bedrock API error: {str(e)}")
            return None
        except Exception as e:
            logger.error(f"Bedrock invocation failed: {str(e)}")
            return None
    
    def generate_from_quip_data(self, quip_data: Dict[str, Any], template: str, manual_inputs: Dict[str, Any]) -> Dict[str, Any]:
        """Generate comprehensive body of work content from Quip documents from Solutions Architect perspective"""
        try:
            all_text = quip_data.get('all_text_content', '')
            document_titles = quip_data.get('document_titles', [])
            
            if not all_text.strip():
                return self._empty_response()
            
            # Extract manual inputs for context
            full_name = manual_inputs.get('fullName', 'Solutions Architect')
            certifications = manual_inputs.get('certifications', [])
            excellence_awards = manual_inputs.get('excellenceAwards', [])
            speaking_engagements = manual_inputs.get('speakingEngagements', '')
            additional_context = manual_inputs.get('additionalContext', '')
            
            prompt = f"""
You are {full_name}, a Cloud Solutions Architect writing your Body of Work document for promotion review. 

Based on the following documents and activities you've been involved in, extract content for ALL RELEVANT SECTIONS of your body of work. Only include content where it naturally fits - don't force content into sections where it doesn't belong.

Document titles: {', '.join(document_titles)}

Your activities and initiatives:
{all_text}

Additional context about your achievements:
- Certifications: {', '.join(certifications) if certifications else 'None specified'}
- Excellence Awards: {', '.join(excellence_awards) if excellence_awards else 'None specified'}
- Speaking Engagements: {speaking_engagements if speaking_engagements else 'None specified'}
- Additional Context: {additional_context if additional_context else 'None specified'}

Extract content for the following sections from YOUR perspective as the Solutions Architect. Only populate sections where relevant content exists in the documents:

Return as JSON:
{{
    "summary": "Write a 150-180 word executive summary from your perspective highlighting YOUR achievements, impact, certifications, speaking engagements, and awards. Focus on quantifiable outcomes and professional growth.",
    
    "customerStories": [
        {{
            "customerName": "Customer name if mentioned in documents",
            "customerIntro": "Brief introduction to the customer and their business",
            "situation": "The customer situation or challenge you encountered",
            "taskAction": "What you did to help the customer - your specific actions and contributions",
            "result": "The outcome of your work and what was achieved",
            "customerImpact": "Business value delivered to the customer (cost savings, efficiency gains, etc.)",
            "cloudImpact": "Value delivered to the organization (revenue, strategic value, relationship building)",
            "opportunities": "Any follow-up opportunities or outcomes that resulted from this work"
        }}
    ],
    
    "thoughtLeadership": [
        {{
            "activityName": "Name of the thought leadership activity or initiative YOU led",
            "description": "Describe what YOU did in this activity, your role, and your contributions",
            "impactMetrics": "Quantify the impact of YOUR work - attendance numbers, feedback scores, business outcomes",
            "artifacts": "Any deliverables, presentations, code, or documentation you created",
            "averageCSAT": "Customer satisfaction scores if mentioned",
            "opportunitiesInfluenced": "Opportunities, outcomes, or follow-up work that resulted from YOUR efforts"
        }}
    ],
    
    "organizationalCapabilities": "Describe YOUR contributions to organizational capabilities - mentorship YOU provided, process improvements YOU implemented, knowledge sharing YOU led, team development YOU supported, strategic initiatives YOU drove. Write from your perspective about what YOU accomplished.",
    
    "customerImpactMetrics": {{
        "customerEngagements": "Number of customer engagements if mentioned",
        "workloadsLaunched": "Number of workloads or projects launched",
        "activitiesLogged": "Number of activities or interactions",
        "architectureReviews": "Number of architecture reviews conducted",
        "workshopDays": "Number of workshop or training days delivered",
        "partnerEngagements": "Number of partner engagements",
        "pipelineValue": "Pipeline value influenced with description"
    }},
    
    "professionalism": {{
        "certifications": "Any certifications mentioned in the documents (in addition to manual inputs)",
        "speakingEngagements": "Speaking engagements or presentations mentioned in documents",
        "publications": "Any blogs, articles, or publications mentioned",
        "communityContributions": "Open source contributions, community involvement",
        "awards": "Any awards or recognition mentioned in documents"
    }},
    
    "feedback": "Any customer feedback, peer feedback, or recognition mentioned in the documents. Include specific quotes or testimonials if available.",
    
    "goals": [
        {{
            "type": "technical|career",
            "description": "Any goals, objectives, or future plans mentioned in the documents",
            "dueDate": "Timeline if mentioned"
        }}
    ]
}}

IMPORTANT: 
- Write from YOUR perspective as the Solutions Architect (use "I", "my", "led", "delivered", "achieved")
- Only populate sections where relevant content actually exists in the documents
- If a section has no relevant content, return empty arrays [] or empty strings ""
- Focus on YOUR role and contributions, not just summarizing what happened
- Include specific achievements and quantifiable impacts where possible
- Integrate the manual input context naturally into your narrative
- This is YOUR body of work document, not a summary of events
- Be thorough but authentic - extract all relevant content but don't fabricate details
"""
            
            response = self._invoke_model(prompt, max_tokens=6000)  # Increased token limit for comprehensive response
            
            if response:
                try:
                    # Clean the response to ensure it's valid JSON
                    cleaned_response = response.strip()
                    
                    # Try to find JSON content if the response has extra text
                    import re
                    json_match = re.search(r'\{.*\}', cleaned_response, re.DOTALL)
                    if json_match:
                        json_content = json_match.group()
                        content = json.loads(json_content)
                        return self._format_comprehensive_quip_response(content)
                    else:
                        # Try parsing the entire response as JSON
                        content = json.loads(cleaned_response)
                        return self._format_comprehensive_quip_response(content)
                        
                except json.JSONDecodeError as e:
                    logger.warning(f"JSON parsing failed: {str(e)}")
                    # Return a structured response instead of raw text
                    return {
                        'summary': 'Content extracted from document but could not be properly formatted.',
                        'customerStories': [],
                        'thoughtLeadership': [{
                            'id': 'tl_1',
                            'activityName': 'Document Content',
                            'description': response[:500] + '...' if len(response) > 500 else response,
                            'impactMetrics': 'Not specified in document',
                            'opportunitiesInfluenced': 'Not specified in document'
                        }],
                        'organizationalCapabilities': '',
                        'customerImpactMetrics': {},
                        'professionalism': {},
                        'feedback': '',
                        'goals': []
                    }
            
            return self._empty_response()
            
        except Exception as e:
            logger.error(f"Failed to generate content from Quip data: {str(e)}")
            return self._empty_response()
    
    def extract_metrics_from_salesforce(self, salesforce_data: Dict[str, Any]) -> Dict[str, Any]:
        """Extract comprehensive metrics from enhanced Salesforce data"""
        try:
            # Get data from the enhanced structure
            opportunities = salesforce_data.get('opportunities', [])
            activities = salesforce_data.get('activities', [])
            metrics = salesforce_data.get('metrics', {})
            reports = salesforce_data.get('reports', {})
            
            # Calculate comprehensive metrics
            result_metrics = {
                'customerEngagements': len(activities),
                'totalOpportunities': len(opportunities),
                'totalOpportunityValue': metrics.get('total_opportunity_value', 0),
                'activitiesLogged': len(activities),
                'activityBreakdown': metrics.get('activity_breakdown', {}),
                'reportsProcessed': len([r for r in reports.values() if 'error' not in r]) if reports else 0
            }
            
            # Extract specific activity types
            activity_breakdown = metrics.get('activity_breakdown', {})
            result_metrics.update({
                'customerMeetings': activity_breakdown.get('Meeting', 0) + activity_breakdown.get('Call', 0),
                'emailsLogged': activity_breakdown.get('Email', 0),
                'tasksCompleted': activity_breakdown.get('Task', 0),
                'eventsAttended': activity_breakdown.get('Event', 0)
            })
            
            # Calculate opportunity metrics
            if opportunities:
                # Stage analysis
                stage_counts = {}
                closed_won_value = 0
                pipeline_value = 0
                
                for opp in opportunities:
                    stage = opp.get('stageName', 'Unknown')
                    stage_counts[stage] = stage_counts.get(stage, 0) + 1
                    
                    amount = float(opp.get('amount', 0) or 0)
                    if stage and 'closed won' in stage.lower():
                        closed_won_value += amount
                    elif stage and 'closed' not in stage.lower():
                        pipeline_value += amount
                
                result_metrics.update({
                    'opportunityStages': stage_counts,
                    'closedWonValue': closed_won_value,
                    'activePipelineValue': pipeline_value,
                    'averageOpportunityValue': metrics.get('total_opportunity_value', 0) / len(opportunities) if opportunities else 0
                })
            
            # Process report data if available
            if reports:
                for report_id, report_data in reports.items():
                    if 'error' not in report_data:
                        # Extract additional metrics from reports
                        # This would depend on the specific report structure
                        pass
            
            logger.info("Successfully extracted comprehensive metrics from Salesforce data")
            return result_metrics
            
        except Exception as e:
            logger.error(f"Failed to extract metrics from Salesforce data: {str(e)}")
            return {}
    
    def generate_from_marshal_data(self, marshal_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate content from comprehensive Marshal insights from Solutions Architect perspective"""
        try:
            insights = marshal_data.get('personal_insights', [])
            metrics = marshal_data.get('metrics', {})
            
            if not insights:
                return {}
            
            # Format insights for analysis
            insights_summary = self._format_marshal_insights_for_analysis(insights, metrics)
            
            prompt = f"""
You are a Cloud Solutions Architect writing your Body of Work document based on your Marshal insights data.

Your Marshal insights and activities:
Total Insights: {metrics.get('total_insights', len(insights))}
Category Breakdown: {metrics.get('category_breakdown', {})}
SFDC Linked Insights: {metrics.get('sfdc_linked_insights', 0)}
Report Linked Insights: {metrics.get('report_linked_insights', 0)}

Detailed Insights:
{insights_summary}

Write the following sections from YOUR perspective as the Solutions Architect:

1. Executive Summary: Write about YOUR achievements and impact based on the Marshal data
2. Organizational Capabilities: Describe YOUR contributions to organizational growth
3. Customer Stories: Extract any customer-related activities from your insights

Return a JSON response:
{{
    "summary": "Write a 150-180 word executive summary from your perspective highlighting YOUR key achievements, impact, mentorship activities, and professional growth based on the Marshal insights",
    "organizationalCapabilities": "Describe YOUR specific contributions to organizational capabilities - mentorship YOU provided, process improvements YOU implemented, knowledge sharing YOU led, strategic initiatives YOU drove. Write from your perspective about what YOU accomplished.",
    "customerStories": [
        {{
            "customerName": "Customer name if identifiable from insights",
            "situation": "The customer situation you encountered",
            "taskAction": "What you did to help the customer",
            "result": "The outcome of your work",
            "customerImpact": "Business value delivered to customer",
            "cloudImpact": "Value delivered to the organization",
            "opportunities": "Any follow-up opportunities created"
        }}
    ],
    "thoughtLeadership": [
        {{
            "activityName": "Name of thought leadership activity from insights",
            "description": "What you did in this activity",
            "impactMetrics": "Measurable outcomes from your work",
            "opportunitiesInfluenced": "Opportunities or outcomes that resulted"
        }}
    ]
}}

IMPORTANT:
- Write from YOUR perspective using first person ("I", "my", "led", "achieved", "contributed")
- Focus on YOUR role and specific contributions
- Include quantifiable achievements where possible
- Extract customer stories and thought leadership activities from the insights
- This is YOUR body of work, not a summary of data
"""
            
            response = self._invoke_model(prompt, max_tokens=4000)
            
            if response:
                try:
                    content = json.loads(response)
                    logger.info("Successfully generated comprehensive content from Marshal data")
                    return content
                except json.JSONDecodeError:
                    logger.warning("Could not parse Marshal content JSON response")
                    return {"summary": response[:1000]}
            
            return {}
            
        except Exception as e:
            logger.error(f"Failed to generate content from Marshal data: {str(e)}")
            return {}
    
    def _format_marshal_insights_for_analysis(self, insights: List[Dict[str, Any]], metrics: Dict[str, Any]) -> str:
        """Format Marshal insights for AI analysis"""
        if not insights:
            return "No insights available."
        
        formatted = ""
        for i, insight in enumerate(insights[:10], 1):  # Limit to 10 most recent
            formatted += f"\n{i}. {insight.get('title', 'Untitled Insight')}\n"
            formatted += f"   Category: {insight.get('category', 'N/A')}\n"
            formatted += f"   Date: {insight.get('created_at', 'N/A')}\n"
            formatted += f"   SFDC Link: {insight.get('sfdc_link', 'None')}\n"
            formatted += f"   Report Number: {insight.get('report_number', 'None')}\n"
            
            description = insight.get('description', '')
            if description:
                # Truncate long descriptions
                if len(description) > 300:
                    description = description[:300] + "..."
                formatted += f"   Content: {description}\n"
            
            formatted += f"   Status: {insight.get('status', 'N/A')}\n"
            formatted += f"   Priority: {insight.get('priority', 'N/A')}\n"
            formatted += "   ---\n"
        
        return formatted
    
    def generate_complete_document(self, raw_data: Dict[str, Any], manual_inputs: Dict[str, Any], template: str) -> Dict[str, Any]:
        """Generate complete body of work document integrating all data sources from Solutions Architect perspective"""
        try:
            # Start with base structure
            result = {
                'summary': '',
                'customerImpactMetrics': {},
                'customerStories': [],
                'thoughtLeadership': [],
                'organizationalCapabilities': '',
                'professionalism': {},
                'feedback': '',
                'goals': []
            }
            
            # Process Quip data first with manual inputs integration
            quip_data = raw_data.get('quipData')
            if quip_data:
                quip_content = self.generate_from_quip_data(quip_data, template, manual_inputs)
                if quip_content.get('summary'):
                    result['summary'] = quip_content['summary']
                if quip_content.get('customerStories'):
                    result['customerStories'].extend(quip_content['customerStories'])
                if quip_content.get('thoughtLeadership'):
                    result['thoughtLeadership'].extend(quip_content['thoughtLeadership'])
                if quip_content.get('organizationalCapabilities'):
                    result['organizationalCapabilities'] = quip_content['organizationalCapabilities']
            
            # Process Salesforce data
            salesforce_data = raw_data.get('salesforceData')
            if salesforce_data:
                metrics = self.extract_metrics_from_salesforce(salesforce_data)
                result['customerImpactMetrics'].update(metrics)
            
            # Process Marshal data with manual inputs context
            marshal_data = raw_data.get('marshalData')
            if marshal_data:
                marshal_content = self.generate_from_marshal_data(marshal_data)
                if marshal_content.get('summary') and not result['summary']:
                    result['summary'] = marshal_content['summary']
                if marshal_content.get('organizationalCapabilities') and not result['organizationalCapabilities']:
                    result['organizationalCapabilities'] = marshal_content['organizationalCapabilities']
            
            # Generate summary if not already created, ensuring manual inputs are integrated
            if not result['summary']:
                result['summary'] = self.generate_executive_summary(raw_data, manual_inputs, template)
            
            # Enhance organizational capabilities with manual inputs if needed
            if not result['organizationalCapabilities'] and manual_inputs.get('additionalContext'):
                result['organizationalCapabilities'] = self._generate_organizational_capabilities_from_manual_inputs(manual_inputs)
            
            # Add manual inputs to professionalism section
            result['professionalism'] = {
                'certifications': manual_inputs.get('certifications', []),
                'excellenceAwards': manual_inputs.get('excellenceAwards', []),
                'speakingEngagements': manual_inputs.get('speakingEngagements', ''),
                'additionalContext': manual_inputs.get('additionalContext', '')
            }
            
            return result
            
        except Exception as e:
            logger.error(f"Failed to generate complete document: {str(e)}")
            return self._empty_response()
    
    def _generate_organizational_capabilities_from_manual_inputs(self, manual_inputs: Dict[str, Any]) -> str:
        """Generate organizational capabilities section from manual inputs when other sources are not available"""
        try:
            additional_context = manual_inputs.get('additionalContext', '')
            certifications = manual_inputs.get('certifications', [])
            speaking_engagements = manual_inputs.get('speakingEngagements', '')
            full_name = manual_inputs.get('fullName', 'Solutions Architect')
            
            if not additional_context and not certifications and not speaking_engagements:
                return ''
            
            prompt = f"""
You are {full_name}, a Cloud Solutions Architect writing the Organizational Capabilities section of your Body of Work document.

Based on your achievements and activities:
- Additional Context: {additional_context}
- Certifications: {', '.join(certifications) if certifications else 'None'}
- Speaking Engagements: {speaking_engagements if speaking_engagements else 'None'}

Write the Organizational Capabilities section from YOUR perspective, describing:
• Mentorship activities YOU provided
• Process improvements YOU implemented  
• Knowledge sharing initiatives YOU led
• Strategic initiatives YOU contributed to
• Team development efforts YOU supported
• Any other organizational contributions YOU made

Write from your perspective using first person ("I", "my", "led", "implemented", "mentored").
Focus on YOUR specific contributions to advancing organizational capabilities.

Return only the organizational capabilities text, no additional formatting.
"""
            
            response = self._invoke_model(prompt, max_tokens=2000)
            return response.strip() if response else ''
            
        except Exception as e:
            logger.error(f"Failed to generate organizational capabilities from manual inputs: {str(e)}")
            return ''
    
    def _format_complete_response(self, content: Dict[str, Any]) -> Dict[str, Any]:
        """Format complete response to match frontend expectations"""
        # Extract customer stories with proper formatting
        formatted_stories = []
        for i, story in enumerate(content.get('customerStories', [])):
            formatted_stories.append({
                'id': f'story_{i+1}',
                'customerName': story.get('customerName', f'Customer {i+1}'),
                'customerIntro': story.get('customerIntro', ''),
                'situation': story.get('situation', ''),
                'taskAction': story.get('taskAction', ''),
                'result': story.get('result', ''),
                'customerImpact': story.get('customerImpact', ''),
                'cloudImpact': story.get('cloudImpact', ''),
                'opportunities': story.get('opportunities', '')
            })
        
        # Extract thought leadership activities
        formatted_tl = []
        for i, tl in enumerate(content.get('thoughtLeadership', [])):
            formatted_tl.append({
                'id': f'tl_{i+1}',
                'activityName': tl.get('activityName', f'Activity {i+1}'),
                'description': tl.get('description', ''),
                'impactMetrics': tl.get('impactMetrics', ''),
                'artifacts': tl.get('artifacts', ''),
                'averageCSAT': tl.get('averageCSAT', ''),
                'opportunitiesInfluenced': tl.get('opportunitiesInfluenced', '')
            })
        
        # Format goals
        formatted_goals = []
        goals_data = content.get('goals', {})
        for goal in goals_data.get('technical', []):
            formatted_goals.append({
                'type': 'technical',
                'description': goal.get('goal', ''),
                'dueDate': goal.get('dueDate', '')
            })
        for goal in goals_data.get('career', []):
            formatted_goals.append({
                'type': 'career',
                'description': goal.get('goal', ''),
                'dueDate': goal.get('dueDate', '')
            })
        
        return {
            'fullDocument': content.get('fullDocument', ''),
            'summary': content.get('summary', ''),
            'customerImpactMetrics': content.get('customerImpactMetrics', {}),
            'customerStories': formatted_stories,
            'thoughtLeadership': formatted_tl,
            'organizationalCapabilities': content.get('organizationalCapabilities', ''),
            'professionalism': content.get('professionalism', {}),
            'feedback': content.get('feedback', ''),
            'goals': formatted_goals
        }
    
    def _format_comprehensive_quip_response(self, content: Dict[str, Any]) -> Dict[str, Any]:
        """Format comprehensive Quip response to match frontend expectations"""
        logger.info(f"Formatting comprehensive Quip response with keys: {list(content.keys())}")
        
        # Format customer stories
        formatted_stories = []
        for i, story in enumerate(content.get('customerStories', [])):
            if story and isinstance(story, dict):  # Only process if story has content
                formatted_stories.append({
                    'id': f'quip_story_{i+1}',
                    'customerName': story.get('customerName', f'Customer {i+1}'),
                    'customerIntro': story.get('customerIntro', ''),
                    'situation': story.get('situation', ''),
                    'taskAction': story.get('taskAction', ''),
                    'result': story.get('result', ''),
                    'customerImpact': story.get('customerImpact', ''),
                    'cloudImpact': story.get('cloudImpact', ''),
                    'opportunities': story.get('opportunities', '')
                })
        
        # Format thought leadership
        formatted_tl = []
        for i, tl in enumerate(content.get('thoughtLeadership', [])):
            if tl and isinstance(tl, dict):  # Only process if tl has content
                formatted_tl.append({
                    'id': f'quip_tl_{i+1}',
                    'activityName': tl.get('activityName', f'Activity {i+1}'),
                    'description': tl.get('description', ''),
                    'impactMetrics': tl.get('impactMetrics', ''),
                    'artifacts': tl.get('artifacts', ''),
                    'averageCSAT': tl.get('averageCSAT', ''),
                    'opportunitiesInfluenced': tl.get('opportunitiesInfluenced', '')
                })
        
        # Format goals
        formatted_goals = []
        for i, goal in enumerate(content.get('goals', [])):
            if goal and isinstance(goal, dict):  # Only process if goal has content
                formatted_goals.append({
                    'id': f'quip_goal_{i+1}',
                    'type': goal.get('type', 'technical'),
                    'description': goal.get('description', ''),
                    'dueDate': goal.get('dueDate', '')
                })
        
        # Extract and clean metrics
        metrics = content.get('customerImpactMetrics', {})
        cleaned_metrics = {}
        if isinstance(metrics, dict):
            for key, value in metrics.items():
                if value and str(value).strip():  # Only include non-empty values
                    cleaned_metrics[key] = value
        
        # Extract and clean professionalism
        professionalism = content.get('professionalism', {})
        cleaned_professionalism = {}
        if isinstance(professionalism, dict):
            for key, value in professionalism.items():
                if value and str(value).strip():  # Only include non-empty values
                    cleaned_professionalism[key] = value
        
        result = {
            'summary': content.get('summary', ''),
            'customerStories': formatted_stories,
            'thoughtLeadership': formatted_tl,
            'organizationalCapabilities': content.get('organizationalCapabilities', ''),
            'customerImpactMetrics': cleaned_metrics,
            'professionalism': cleaned_professionalism,
            'feedback': content.get('feedback', ''),
            'goals': formatted_goals
        }
        
        logger.info(f"Formatted comprehensive response: {len(formatted_stories)} stories, {len(formatted_tl)} thought leadership, {len(formatted_goals)} goals")
        return result
    
    def _format_simple_response(self, content: Dict[str, Any]) -> Dict[str, Any]:
        """Format simple response from Bedrock to match frontend expectations (backward compatibility)"""
        logger.info(f"Formatting simple response with keys: {list(content.keys())}")
        logger.info(f"organizationalCapabilities type: {type(content.get('organizationalCapabilities'))}")
        
        formatted_tl = []
        for i, tl in enumerate(content.get('thoughtLeadership', [])):
            formatted_tl.append({
                'id': f'tl_{i+1}',
                'activityName': tl.get('activityName', f'Activity {i+1}'),
                'description': tl.get('description', ''),
                'impactMetrics': tl.get('impactMetrics', ''),
                'opportunitiesInfluenced': tl.get('opportunitiesInfluenced', '')
            })
        
        result = {
            'summary': content.get('summary', ''),
            'customerStories': content.get('customerStories', []),
            'thoughtLeadership': formatted_tl,
            'organizationalCapabilities': content.get('organizationalCapabilities', '')
        }
        
        # Check if organizationalCapabilities contains the entire JSON response
        org_cap = result['organizationalCapabilities']
        if isinstance(org_cap, str) and org_cap.strip().startswith('{') and 'thoughtLeadership' in org_cap:
            logger.warning("Detected full JSON in organizationalCapabilities field, extracting proper value")
            try:
                parsed = json.loads(org_cap)
                if isinstance(parsed, dict):
                    result['organizationalCapabilities'] = parsed.get('organizationalCapabilities', '')
                    # Update other fields if they're empty
                    if not result['summary'] and parsed.get('summary'):
                        result['summary'] = parsed['summary']
                    if not result['thoughtLeadership'] and parsed.get('thoughtLeadership'):
                        formatted_tl = []
                        for i, tl in enumerate(parsed['thoughtLeadership']):
                            formatted_tl.append({
                                'id': f'tl_{i+1}',
                                'activityName': tl.get('activityName', f'Activity {i+1}'),
                                'description': tl.get('description', ''),
                                'impactMetrics': tl.get('impactMetrics', ''),
                                'opportunitiesInfluenced': tl.get('opportunitiesInfluenced', '')
                            })
                        result['thoughtLeadership'] = formatted_tl
            except json.JSONDecodeError:
                result['organizationalCapabilities'] = ''
        
        logger.info(f"Final formatted organizationalCapabilities: {repr(result['organizationalCapabilities'])[:200]}...")
        return result

    def _format_quip_response(self, content: Dict[str, Any]) -> Dict[str, Any]:
        """Format Quip response to match frontend expectations"""
        # Check if this is the new complete format
        if 'fullDocument' in content:
            return self._format_complete_response(content)
        
        # Legacy format handling
        formatted_stories = []
        for i, story in enumerate(content.get('customerStories', [])):
            formatted_stories.append({
                'id': story.get('id', f'quip_story_{i+1}'),
                'customerName': story.get('customerName', 'Customer from Quip'),
                'situation': story.get('situation', ''),
                'taskAction': story.get('taskAction', ''),
                'result': story.get('result', ''),
                'customerImpact': story.get('customerImpact', ''),
                'cloudImpact': story.get('cloudImpact', ''),
                'opportunities': story.get('opportunities', '')
            })
        
        formatted_tl = []
        for i, tl in enumerate(content.get('thoughtLeadership', [])):
            formatted_tl.append({
                'id': tl.get('id', f'quip_tl_{i+1}'),
                'description': tl.get('description', ''),
                'impactMetrics': tl.get('impactMetrics', ''),
                'artifacts': tl.get('artifacts', ''),
                'averageCSAT': tl.get('averageCSAT', ''),
                'opportunitiesInfluenced': tl.get('opportunitiesInfluenced', '')
            })
        
        return {
            'summary': content.get('summary', ''),
            'customerStories': formatted_stories,
            'thoughtLeadership': formatted_tl,
            'organizationalCapabilities': content.get('organizationalCapabilities', '')
        }
    
    def _fallback_response(self, response: str) -> Dict[str, Any]:
        """Create fallback response when JSON parsing fails"""
        # Try to extract JSON from the response if it contains JSON-like content
        try:
            # Look for JSON content in the response
            import re
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                json_content = json_match.group()
                parsed_content = json.loads(json_content)
                return self._format_simple_response(parsed_content)
        except:
            pass
        
        return {
            'summary': response[:500] + '...' if len(response) > 500 else response,
            'customerStories': [],
            'thoughtLeadership': [],
            'organizationalCapabilities': ''
        }
    
    def _empty_response(self) -> Dict[str, Any]:
        """Return empty response structure"""
        return {
            'summary': '',
            'customerImpactMetrics': {},
            'customerStories': [],
            'thoughtLeadership': [],
            'organizationalCapabilities': '',
            'professionalism': {},
            'feedback': '',
            'goals': []
        }
    
    def generate_executive_summary(self, raw_data: Dict[str, Any], manual_inputs: Dict[str, Any], template: str) -> str:
        """Generate executive summary from Solutions Architect perspective integrating all data sources"""
        try:
            # Get basic info
            full_name = manual_inputs.get('fullName', 'Solutions Architect')
            certifications = manual_inputs.get('certifications', [])
            excellence_awards = manual_inputs.get('excellenceAwards', [])
            speaking_engagements = manual_inputs.get('speakingEngagements', '')
            additional_context = manual_inputs.get('additionalContext', '')
            
            # Extract data from sources
            quip_data = raw_data.get('quipData', {})
            salesforce_data = raw_data.get('salesforceData', {})
            marshal_data = raw_data.get('marshalData', {})
            
            # Get content from Quip documents for context
            quip_content = quip_data.get('all_text_content', '') if quip_data else ''
            document_titles = quip_data.get('document_titles', []) if quip_data else []
            
            prompt = f"""
You are {full_name}, a Cloud Solutions Architect writing the executive summary for your Body of Work promotion document.

Write a 150-180 word executive summary from YOUR perspective that includes:

Your achievements and activities:
{f"Based on your work documented in: {', '.join(document_titles)}" if document_titles else ""}
{quip_content[:1000] + "..." if len(quip_content) > 1000 else quip_content}

Your professional accomplishments:
- Certifications achieved: {', '.join(certifications) if certifications else 'None specified'}
- Excellence Awards received: {', '.join(excellence_awards) if excellence_awards else 'None specified'}  
- Speaking engagements: {speaking_engagements if speaking_engagements else 'None specified'}
- Additional context: {additional_context if additional_context else 'None specified'}

Data sources available:
- Quip Documents: {len(quip_data.get('documents', [])) if quip_data else 0} documents analyzed
- Salesforce Data: {'Available' if salesforce_data else 'Not available'}
- Marshal Data: {'Available' if marshal_data else 'Not available'}

Write your executive summary following this structure:
• YOUR till-date snapshot summary as a Solutions Architect
• Total opportunity value and pipeline impact YOU influenced
• Certifications YOU achieved during this period
• Speaking engagements YOU delivered with CSAT scores
• Excellence Awards YOU received
• Key customer outcomes and business impact from YOUR work

IMPORTANT:
- Write from YOUR perspective using first person ("I", "my", "achieved", "delivered", "led")
- This is YOUR body of work, not a summary of events
- Include quantifiable metrics and specific achievements where possible
- Integrate all the manual input information naturally into your narrative
- Focus on YOUR impact and contributions as a Solutions Architect
- Stay within 150-180 words

Return only the executive summary text, no JSON formatting or additional text.
"""
            
            response = self._invoke_model(prompt, max_tokens=1500)
            
            if response:
                # Clean up the response and ensure it's within word count
                summary = response.strip()
                words = summary.split()
                if len(words) > 180:
                    summary = ' '.join(words[:180]) + '...'
                return summary
            
            return self._generate_fallback_summary(manual_inputs, template)
            
        except Exception as e:
            logger.error(f"Failed to generate executive summary: {str(e)}")
            return self._generate_fallback_summary(manual_inputs, template)
    
    def generate_complete_body_of_work(self, raw_data: Dict[str, Any], manual_inputs: Dict[str, Any], template: str) -> str:
        """Generate complete Body of Work document in the exact template format"""
        try:
            # Get basic info
            full_name = manual_inputs.get('fullName', 'Solution Architect')
            body_of_work = manual_inputs.get('bodyOfWork', 'Technical Leadership')
            year = manual_inputs.get('year', '2024')
            
            # Combine all available data
            all_data = {
                'quip_data': raw_data.get('quipData', {}),
                'salesforce_data': raw_data.get('salesforceData', {}),
                'marshal_data': raw_data.get('marshalData', {}),
                'manual_inputs': manual_inputs
            }
            
            prompt = f"""
Generate a complete Body of Work report for Cloud Solution Architect promotion using this EXACT template format:

**Full Name - Body of Work - Year - Template**

{full_name} - {body_of_work} - {year} - {template}

Create a copy of this document by going to Document → Copy Document and create a copy in your private folder.

[Note: Include quantifiable metrics, opportunity IDs, and supporting documentation wherever possible]

**Summary (150-180 words)**

* Till date snapshot summary
* Total opportunity value and pipeline impact
* Certifications achieved
* Speaking engagements with average CSAT score
* Excellence Awards received

**Customer Impact Metrics**

* Customer engagements completed
* Workloads launched
* Activities logged
* Architecture reviews conducted
* Workshop/immersion days delivered
* Partner engagements
* Pipeline value influenced

**Customer Impact Stories**

[Note: Include as much information as possible, dive deep and include metrics]
Consider: CSC, Field, SpecReq, Immersion Days

[Customer 1]

Customer Intro:
Situation:
Task/Action:
Result:

* Customer Impact: [Business value, cost savings, etc.]
* Cloud Impact: [Revenue, strategic value]

Consequent Opportunities Created:

[Customer 2]

[Same structure as Customer 1]

[Customer 3]

[Same structure as Customer 1]

**Thought Leadership**

Consider: Public Speaking, Blogs, Multi Customer Events, Code Samples, External Customer Panels, SFIDs, Immersion Days

[Activity 1]

* Description
* Impact metrics
* Supporting artifacts (GitHub links, blog posts)
* Average CSAT
* Opportunities influenced

[Activity 2]

[Same structure as Activity 1]

**Advancing Organizational Capabilities**

* Mentorship Activities - AB panel participation (Compass entries), Dry run feedback (Compass entries), Intern mentorship impact, TechU contributions
* Product Feature Requests - Customer impact, Revenue influence
* Process Improvements
* Strategic Initiatives

**Continuous Professionalism**

* Certifications held
* MBR entries count
* TFC participation status
* Speaker status level

**Extras**

Additional contributions not fitting above categories

**Feedbacks**

* Internal Stakeholder Feedback
* External Customer Feedback
* Excellence Award References
* Other Recognition

**{year} - Forward Looking Goals**

Technical Goals

1. [Goal] - [Due Date]
2. [Goal] - [Due Date]
3. [Goal] - [Due Date]

Career Goals

1. [Goal] - [Due Date]
2. [Goal] - [Due Date]
3. [Goal] - [Due Date]

Available data to analyze:
{json.dumps(all_data, indent=2)}

Generate a comprehensive, professional Body of Work report that follows the exact template structure above. Include specific metrics, customer names, opportunity values, and concrete achievements. Use professional language suitable for promotion review.

Return the complete formatted document as a single text response.
"""
            
            response = self._invoke_model(prompt, max_tokens=10000)
            
            if response:
                return response.strip()
            
            return self._generate_template_skeleton(full_name, body_of_work, year, template)
            
        except Exception as e:
            logger.error(f"Failed to generate complete body of work: {str(e)}")
            return self._generate_template_skeleton(full_name, body_of_work, year, template)
    
    def _generate_template_skeleton(self, full_name: str, body_of_work: str, year: str, template: str) -> str:
        """Generate basic template skeleton when AI generation fails"""
        return f"""**Full Name - Body of Work - Year - Template**

{full_name} - {body_of_work} - {year} - {template}

Create a copy of this document by going to Document → Copy Document and create a copy in your private folder.

[Note: Include quantifiable metrics, opportunity IDs, and supporting documentation wherever possible]

**Summary (150-180 words)**

* Till date snapshot summary
* Total opportunity value and pipeline impact
* Certifications achieved
* Speaking engagements with average CSAT score
* Excellence Awards received

**Customer Impact Metrics**

* Customer engagements completed: [To be filled]
* Workloads launched: [To be filled]
* Activities logged: [To be filled]
* Architecture reviews conducted: [To be filled]
* Workshop/immersion days delivered: [To be filled]
* Partner engagements: [To be filled]
* Pipeline value influenced: [To be filled]

**Customer Impact Stories**

[Note: Include as much information as possible, dive deep and include metrics]

[Customer stories to be added based on available data]

**Thought Leadership**

[Thought leadership activities to be added]

**Advancing Organizational Capabilities**

* Mentorship Activities - [To be filled]
* Product Feature Requests - [To be filled]
* Process Improvements - [To be filled]
* Strategic Initiatives - [To be filled]

**Continuous Professionalism**

* Certifications held: [To be filled]
* MBR entries count: [To be filled]
* TFC participation status: [To be filled]
* Speaker status level: [To be filled]

**Extras**

[Additional contributions to be added]

**Feedbacks**

* Internal Stakeholder Feedback: [To be filled]
* External Customer Feedback: [To be filled]
* Excellence Award References: [To be filled]
* Other Recognition: [To be filled]

**{year} - Forward Looking Goals**

Technical Goals

1. [Goal] - [Due Date]
2. [Goal] - [Due Date]
3. [Goal] - [Due Date]

Career Goals

1. [Goal] - [Due Date]
2. [Goal] - [Due Date]
3. [Goal] - [Due Date]
"""
    
    def _generate_fallback_summary(self, manual_inputs: Dict[str, Any], template: str) -> str:
        """Generate fallback summary from Solutions Architect perspective using manual inputs"""
        try:
            full_name = manual_inputs.get('fullName', 'Solutions Architect')
            certifications = manual_inputs.get('certifications', [])
            excellence_awards = manual_inputs.get('excellenceAwards', [])
            speaking_engagements = manual_inputs.get('speakingEngagements', '')
            additional_context = manual_inputs.get('additionalContext', '')
            
            prompt = f"""
You are {full_name}, a Cloud Solutions Architect writing your executive summary for promotion.

Write a 150-180 word executive summary from YOUR perspective using the information you have:

Your professional accomplishments:
- Template: {template}
- Certifications: {', '.join(certifications) if certifications else 'None specified'}
- Awards: {', '.join(excellence_awards) if excellence_awards else 'None specified'}
- Speaking: {speaking_engagements if speaking_engagements else 'None specified'}
- Additional context: {additional_context if additional_context else 'None specified'}

Write from YOUR perspective including:
• YOUR till-date snapshot as a Solutions Architect
• Total opportunity value and pipeline impact YOU influenced
• Certifications YOU achieved
• Speaking engagements YOU delivered with CSAT scores
• Excellence Awards YOU received
• YOUR key contributions and achievements

Use first person ("I", "my", "achieved", "delivered") and focus on YOUR impact and readiness for promotion.

Return only the summary text, no additional formatting.
"""
            
            response = self._invoke_model(prompt, max_tokens=1000)
            return response.strip() if response else f"As a Solutions Architect, I have achieved significant impact through customer engagements, technical leadership, and professional development including {len(certifications)} certifications and {len(excellence_awards)} Excellence Awards."
            
        except Exception:
            return f"As a Solutions Architect, I have achieved significant impact through customer engagements, technical leadership, and professional development including {len(manual_inputs.get('certifications', []))} certifications and {len(manual_inputs.get('excellenceAwards', []))} Excellence Awards."
