import logging
import re
from datetime import datetime
from typing import List, Dict, Any, Optional
from atlas_core.connectors import get_connector
from atlas_core.connectors.config import ConnectorConfig
from atlas_core.utils.driver_utils import get_driver

logger = logging.getLogger(__name__)

class AtlasService:
    def __init__(self):
        self.config = ConnectorConfig(
            headless=True,
            timeout=120,
            use_cache=True,
            cache_ttl=7200,  # 2 hours cache
            max_retries=3
        )
        self.salesforce_connector = None
        self.marshal_connector = None
        self.phonetool_connector = None
        self.driver = None
        self._initialize_connectors()
    
    def _initialize_connectors(self):
        """Initialize Atlas connectors"""
        try:
            # Initialize Salesforce connector
            salesforce_class = get_connector("salesforce")
            self.salesforce_connector = salesforce_class(self.config)
            logger.info("Salesforce connector initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Salesforce connector: {str(e)}")
            self.salesforce_connector = None
        
        try:
            # Initialize Marshal connector
            marshal_class = get_connector("marshal")
            self.marshal_connector = marshal_class(self.config)
            logger.info("Marshal connector initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Marshal connector: {str(e)}")
            self.marshal_connector = None
        
        try:
            # Initialize Phonetool connector for getting current user
            phonetool_class = get_connector("phonetool")
            self.phonetool_connector = phonetool_class(self.config)
            logger.info("Phonetool connector initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Phonetool connector: {str(e)}")
            self.phonetool_connector = None
    
    def is_available(self) -> bool:
        """Check if Atlas services are available"""
        return (self.salesforce_connector is not None or 
                self.marshal_connector is not None or
                self.phonetool_connector is not None)
    
    def get_current_user_info(self) -> Dict[str, Any]:
        """Get current user information from available sources"""
        user_info = {
            'email': None,
            'login': None,
            'name': None,
            'salesforce_id': None,
            'sources': []
        }
        
        # Try to get user info from Phonetool first
        if self.phonetool_connector:
            try:
                self.phonetool_connector.connect()
                
                phonetool_user = self.phonetool_connector.fetch_data(
                    operation="get_current_email",
                    parameters={}
                )
                
                if phonetool_user:
                    user_info['email'] = phonetool_user.get('email')
                    user_info['login'] = phonetool_user.get('login') or phonetool_user.get('alias')
                    user_info['name'] = phonetool_user.get('name')
                    user_info['sources'].append('phonetool')
                    logger.info(f"Got user info from Phonetool: {user_info['login']}")
                
                self.phonetool_connector.disconnect()
                
            except Exception as e:
                logger.warning(f"Could not get user info from Phonetool: {str(e)}")
        
        # Try to get user info from Salesforce
        if self.salesforce_connector:
            try:
                if not self.driver:
                    self.driver = get_driver(self.config)
                    self.salesforce_connector.set_driver(self.driver)
                
                self.salesforce_connector.connect()
                
                sf_user = self.salesforce_connector.fetch_data(
                    operation="user.get_current_user",
                    parameters={}
                )
                
                if sf_user:
                    user_info['salesforce_id'] = sf_user.get("sfdc", {}).get("id")
                    if not user_info['email']:
                        user_info['email'] = sf_user.get('email')
                    if not user_info['name']:
                        user_info['name'] = sf_user.get('name')
                    user_info['sources'].append('salesforce')
                    logger.info(f"Got user info from Salesforce: {user_info['salesforce_id']}")
                
                self.salesforce_connector.disconnect()
                
            except Exception as e:
                logger.warning(f"Could not get user info from Salesforce: {str(e)}")
        
        # Extract login from email if we have email but no login
        if user_info['email'] and not user_info['login']:
            # Extract username from email domain
            user_info['login'] = user_info['email'].split('@')[0]
        
        return user_info
    
    def get_automatic_comprehensive_data(self, date_range: int = 90) -> Dict[str, Any]:
        """Automatically get comprehensive data for the current authenticated user"""
        logger.info("Starting automatic comprehensive data extraction")
        
        # Get current user information
        user_info = self.get_current_user_info()
        
        if not user_info['login']:
            raise Exception("Could not determine current user login. Please ensure you are authenticated with Midway SSO.")
        
        logger.info(f"Extracting data for user: {user_info['login']} ({user_info['name']})")
        
        result = {
            'user_info': user_info,
            'date_range': date_range,
            'marshal_data': None,
            'salesforce_data': None,
            'collection_timestamp': datetime.now().isoformat(),
            'errors': []
        }
        
        # Fetch Marshal data using the detected login
        if self.marshal_connector:
            try:
                logger.info(f"Fetching Marshal data for {user_info['login']}")
                result['marshal_data'] = self.fetch_marshal_data(user_info['login'], date_range)
                logger.info("Marshal data fetched successfully")
            except Exception as e:
                error_msg = f"Marshal data fetch failed: {str(e)}"
                logger.error(error_msg)
                result['errors'].append(error_msg)
        else:
            result['errors'].append("Marshal connector not available")
        
        # Fetch Salesforce data (no reports needed, just opportunities and activities)
        if self.salesforce_connector:
            try:
                logger.info("Fetching Salesforce data")
                result['salesforce_data'] = self.fetch_salesforce_data(None, user_info['login'])
                logger.info("Salesforce data fetched successfully")
            except Exception as e:
                error_msg = f"Salesforce data fetch failed: {str(e)}"
                logger.error(error_msg)
                result['errors'].append(error_msg)
        else:
            result['errors'].append("Salesforce connector not available")
        
        # Log summary
        marshal_insights = result.get('marshal_data', {}).get('metrics', {}).get('total_insights', 0)
        sf_opportunities = result.get('salesforce_data', {}).get('metrics', {}).get('total_opportunities', 0)
        sf_activities = result.get('salesforce_data', {}).get('metrics', {}).get('total_activities', 0)
        
        logger.info(f"Data extraction complete: {marshal_insights} Marshal insights, {sf_opportunities} opportunities, {sf_activities} activities")
        
        return result
    
    def fetch_salesforce_data(self, report_ids: List[str] = None, user_alias: str = None) -> Dict[str, Any]:
        """Fetch comprehensive data from Salesforce including opportunities and activities"""
        if not self.salesforce_connector:
            raise Exception("Salesforce connector not available")
        
        try:
            if not self.driver:
                self.driver = get_driver(self.config)
                self.salesforce_connector.set_driver(self.driver)
            
            self.salesforce_connector.connect()
            
            # Get current user info
            user_info = self.salesforce_connector.fetch_data(
                operation="user.get_current_user",
                parameters={}
            )
            
            user_sf_id = user_info.get("sfdc", {}).get("id")
            
            # Collect opportunities
            opportunities = []
            if user_sf_id:
                try:
                    logger.info(f"Fetching opportunities for user: {user_sf_id}")
                    opportunities = self.salesforce_connector.fetch_data(
                        operation="opportunity.search_opportunities_by_owner",
                        parameters={
                            "owner_id": user_sf_id,
                            "limit": 100  # Increased limit for comprehensive data
                        }
                    ) or []
                    logger.info(f"Found {len(opportunities)} opportunities")
                except Exception as e:
                    logger.warning(f"Could not retrieve opportunities: {str(e)}")
            
            # Collect activities
            activities = []
            try:
                logger.info("Fetching user activities")
                activities_data = self.salesforce_connector.fetch_data(
                    operation="task.search_my_activities",
                    parameters={"limit": 100}  # Increased limit
                )
                if isinstance(activities_data, dict):
                    activities = activities_data.get("activities", [])
                else:
                    activities = activities_data or []
                logger.info(f"Found {len(activities)} activities")
            except Exception as e:
                logger.warning(f"Could not retrieve activities: {str(e)}")
            
            # Process reports if provided
            reports_data = {}
            if report_ids:
                for report_id in report_ids:
                    try:
                        logger.info(f"Fetching Salesforce report: {report_id}")
                        
                        report_data = self.salesforce_connector.fetch_data(
                            operation="report.get_report",
                            parameters={"report_id": report_id}
                        )
                        
                        if report_data:
                            reports_data[report_id] = report_data
                            logger.info(f"Successfully fetched report {report_id}")
                        
                    except Exception as e:
                        logger.error(f"Failed to fetch report {report_id}: {str(e)}")
                        reports_data[report_id] = {"error": str(e)}
            
            # Calculate metrics
            total_opportunity_value = sum(float(opp.get('amount', 0) or 0) for opp in opportunities)
            
            # Categorize activities
            activity_types = {}
            for activity in activities:
                activity_type = activity.get('type', 'Unknown')
                activity_types[activity_type] = activity_types.get(activity_type, 0) + 1
            
            return {
                'user_info': user_info,
                'opportunities': opportunities,
                'activities': activities,
                'reports': reports_data,
                'metrics': {
                    'total_opportunities': len(opportunities),
                    'total_opportunity_value': total_opportunity_value,
                    'total_activities': len(activities),
                    'activity_breakdown': activity_types,
                    'successful_reports': len([r for r in reports_data.values() if 'error' not in r]) if reports_data else 0
                },
                'collection_timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Salesforce data fetch failed: {str(e)}")
            raise
        finally:
            try:
                if self.salesforce_connector:
                    self.salesforce_connector.disconnect()
            except:
                pass
    
    def fetch_marshal_data(self, login: str, date_range: int) -> Dict[str, Any]:
        """Fetch comprehensive data from Marshal with enhanced processing"""
        if not self.marshal_connector:
            raise Exception("Marshal connector not available")
        
        try:
            self.marshal_connector.connect()
            
            logger.info(f"Fetching Marshal insights for {login} (last {date_range} days)")
            
            # Get personal insights
            insights_data = self.marshal_connector.fetch_data(
                operation="get_insights",
                parameters={
                    "user_ids": [login],  # Updated to match comprehensive_sync format
                    "range_in_days": date_range
                }
            )
            
            # Process and extract key fields from insights
            processed_insights = []
            for insight in insights_data or []:
                processed_insight = self._extract_marshal_fields(insight)
                processed_insights.append(processed_insight)
            
            # Get manager chain insights for context
            manager_insights = None
            try:
                manager_insights = self.marshal_connector.fetch_data(
                    operation="get_insights_manager_chain",
                    parameters={
                        "login": login,
                        "range_in_days": date_range
                    }
                )
            except Exception as e:
                logger.warning(f"Could not fetch manager chain insights: {str(e)}")
            
            # Calculate metrics
            categories = {}
            sfdc_linked_count = 0
            report_linked_count = 0
            
            for insight in processed_insights:
                category = insight.get('category', 'Unknown')
                categories[category] = categories.get(category, 0) + 1
                
                if insight.get('sfdc_link'):
                    sfdc_linked_count += 1
                if insight.get('report_number'):
                    report_linked_count += 1
            
            return {
                'personal_insights': processed_insights,
                'manager_chain_insights': manager_insights or [],
                'login': login,
                'date_range': date_range,
                'metrics': {
                    'total_insights': len(processed_insights),
                    'category_breakdown': categories,
                    'sfdc_linked_insights': sfdc_linked_count,
                    'report_linked_insights': report_linked_count
                },
                'collection_timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Marshal data fetch failed: {str(e)}")
            raise
        finally:
            try:
                if self.marshal_connector:
                    self.marshal_connector.disconnect()
            except:
                pass
    
    def _extract_marshal_fields(self, insight: Dict[str, Any]) -> Dict[str, Any]:
        """Extract key fields from Marshal insight with enhanced processing"""
        return {
            'insight_id': insight.get('resource_id'),
            'title': insight.get('title'),
            'description': insight.get('description'),
            'category': insight.get('category'),
            'created_by': insight.get('created_by'),
            'created_at': insight.get('created_at'),
            'updated_at': insight.get('updated_at'),
            'sfdc_link': self._extract_sfdc_link(insight.get('description', '')),
            'report_number': self._extract_report_number(insight.get('description', '')),
            'visibility': self._format_visibility(insight.get('viewers', [])),
            'tags': insight.get('tags', []),
            'priority': insight.get('priority'),
            'status': insight.get('status')
        }
    
    def _extract_sfdc_link(self, text: str) -> Optional[str]:
        """Extract SFDC links from text"""
        if not text:
            return None
        
        text_lower = text.lower()
        if 'salesforce' in text_lower or 'sfdc' in text_lower or 'opportunity' in text_lower:
            # Look for Salesforce opportunity ID patterns
            sfdc_pattern = r'(006[a-zA-Z0-9]{12,15})'
            matches = re.findall(sfdc_pattern, text)
            if matches:
                return f"https://salesforce.com/{matches[0]}"
            elif 'opportunity' in text_lower:
                return "SFDC Opportunity Referenced"
        return None
    
    def _extract_report_number(self, text: str) -> Optional[str]:
        """Extract report numbers from text"""
        if not text:
            return None
        
        report_patterns = [
            r'report[:\s#]*([0-9]+)',
            r'#([0-9]{3,})',
            r'ticket[:\s#]*([0-9]+)',
            r'case[:\s#]*([0-9]+)',
            r'ab[0-9]+',
            r'awesome\s+builder\s+([0-9]+)'
        ]
        
        for pattern in report_patterns:
            matches = re.findall(pattern, text.lower())
            if matches:
                return matches[0]
        return None
    
    def _format_visibility(self, viewers: List[str]) -> Optional[str]:
        """Format visibility information"""
        if not viewers:
            return None
        return f"Viewers: {', '.join(viewers[:2])}{'...' if len(viewers) > 2 else ''}"
    
    def get_comprehensive_data(self, user_alias: str, date_range: int = 90, report_ids: List[str] = None) -> Dict[str, Any]:
        """Get comprehensive data from both Marshal and Salesforce"""
        logger.info(f"Fetching comprehensive data for {user_alias}")
        
        result = {
            'user_alias': user_alias,
            'date_range': date_range,
            'marshal_data': None,
            'salesforce_data': None,
            'collection_timestamp': datetime.now().isoformat(),
            'errors': []
        }
        
        # Fetch Marshal data
        try:
            result['marshal_data'] = self.fetch_marshal_data(user_alias, date_range)
            logger.info("Marshal data fetched successfully")
        except Exception as e:
            error_msg = f"Marshal data fetch failed: {str(e)}"
            logger.error(error_msg)
            result['errors'].append(error_msg)
        
        # Fetch Salesforce data
        try:
            result['salesforce_data'] = self.fetch_salesforce_data(report_ids, user_alias)
            logger.info("Salesforce data fetched successfully")
        except Exception as e:
            error_msg = f"Salesforce data fetch failed: {str(e)}"
            logger.error(error_msg)
            result['errors'].append(error_msg)
        
        return result
    
    def __del__(self):
        """Cleanup resources"""
        try:
            if self.driver:
                self.driver.quit()
        except:
            pass
