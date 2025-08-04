import logging
import re
from typing import List, Dict, Any, Tuple, Optional
from atlas_core.connectors import get_connector
from atlas_core.connectors.config import ConnectorConfig
from atlas_core.utils.driver import get_driver
import html2text
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

class QuipService:
    def __init__(self):
        self.config = ConnectorConfig(
            headless=False,
            timeout=120,
            use_cache=True,
            cache_ttl=3600,
            max_retries=3
        )
        self.quip_connector = None
        self.driver = None
        self._initialize_connector()
    
    def _initialize_connector(self):
        """Initialize Quip connector"""
        try:
            quip_class = get_connector("quip")
            self.quip_connector = quip_class(self.config)
            logger.info("Quip connector initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Quip connector: {str(e)}")
            self.quip_connector = None
    
    def is_available(self) -> bool:
        """Check if Quip service is available"""
        return self.quip_connector is not None
    
    def validate_url(self, url: str) -> Tuple[bool, Optional[Dict[str, Any]]]:
        """Validate if URL is a valid Quip document"""
        try:
            # Basic Quip URL pattern validation
            quip_patterns = [
                r'https://.*\.quip\.com/.*',
                r'https://quip\.com/.*',
                r'https://.*\.quip-example\.com/.*'
            ]
            
            is_valid_pattern = any(re.match(pattern, url) for pattern in quip_patterns)
            
            if not is_valid_pattern:
                return False, None
            
            # Extract document ID from URL
            document_id = self._extract_document_id(url)
            
            if not document_id:
                return False, None
            
            # Try to get basic document info
            try:
                if not self.driver:
                    self.driver = get_driver(self.config)
                    self.quip_connector.set_driver(self.driver)
                
                self.quip_connector.connect()
                
                # Get document metadata
                document_info = {
                    'id': document_id,
                    'url': url,
                    'title': 'Quip Document',  # Will be updated when fetched
                    'type': 'quip_document'
                }
                
                return True, document_info
                
            except Exception as e:
                logger.warning(f"Could not validate Quip document access: {str(e)}")
                # Still return True if URL pattern matches, as access might be available later
                return True, {
                    'id': document_id,
                    'url': url,
                    'title': 'Quip Document (Access Pending)',
                    'type': 'quip_document'
                }
                
        except Exception as e:
            logger.error(f"URL validation failed: {str(e)}")
            return False, None
    
    def _extract_document_id(self, url: str) -> Optional[str]:
        """Extract document ID from Quip URL"""
        try:
            parts = url.split('/')
            for part in parts:
                if part and not part.startswith('http') and '.' not in part and len(part) > 5:
                    return part
            return None
        except Exception as e:
            logger.error(f"Failed to extract document ID: {str(e)}")
            return None
    
    def get_documents(self, document_urls: List[str]) -> List[Dict[str, Any]]:
        """Get content from multiple Quip documents"""
        documents = []
        
        try:
            if not self.driver:
                self.driver = get_driver(self.config)
                self.quip_connector.set_driver(self.driver)
            
            self.quip_connector.connect()
            
            for url in document_urls:
                try:
                    document_id = self._extract_document_id(url)
                    if not document_id:
                        logger.warning(f"Could not extract document ID from URL: {url}")
                        continue
                    
                    logger.info(f"Fetching Quip document: {document_id}")
                    
                    # Get document content using thread_id (matching working_test)
                    document_data = self.quip_connector.fetch_data(
                        operation="get_document",
                        parameters={
                            "thread_id": document_id
                        }
                    )
                    
                    if document_data:
                        processed_doc = self._process_document_content(document_data, url, document_id)
                        documents.append(processed_doc)
                        logger.info(f"Successfully processed document: {document_id}")
                    
                except Exception as e:
                    logger.error(f"Failed to fetch document {url}: {str(e)}")
                    documents.append({
                        'id': self._extract_document_id(url) or 'unknown',
                        'url': url,
                        'title': 'Failed to Load',
                        'content': '',
                        'text_content': '',
                        'metadata': {'error': str(e)},
                        'sections': []
                    })
            
            return documents
            
        except Exception as e:
            logger.error(f"Failed to get documents: {str(e)}")
            return []
        finally:
            try:
                if self.quip_connector:
                    self.quip_connector.disconnect()
            except:
                pass
    
    def _process_document_content(self, document_data: Dict[str, Any], url: str, document_id: str) -> Dict[str, Any]:
        """Process and structure document content"""
        try:
            # Extract content from the nested structure
            html_content = document_data.get('html', '')
            markdown_content = document_data.get('markdown', '')
            
            # Use markdown content if available, otherwise convert HTML
            if markdown_content:
                text_content = markdown_content
            else:
                h = html2text.HTML2Text()
                h.ignore_links = False
                h.ignore_images = True
                text_content = h.handle(html_content)
            
            # Extract title from document data or URL
            title = 'Quip Document'
            if isinstance(document_data, dict) and 'thread' in document_data:
                title = document_data['thread'].get('title', title)
            
            metadata = {
                'word_count': len(text_content.split()),
                'character_count': len(text_content),
                'document_id': document_id
            }
            
            return {
                'id': document_id,
                'url': url,
                'title': title,
                'content': html_content,
                'text_content': text_content,
                'markdown_content': markdown_content,
                'metadata': metadata,
                'sections': []
            }
            
        except Exception as e:
            logger.error(f"Failed to process document content: {str(e)}")
            return {
                'id': document_id,
                'url': url,
                'title': 'Processing Error',
                'content': '',
                'text_content': '',
                'metadata': {'error': str(e)},
                'sections': []
            }
    

    
    def process_documents(self, quip_documents: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Process multiple Quip documents and return structured data"""
        try:
            document_urls = [doc.get('url') for doc in quip_documents if doc.get('url')]
            
            if not document_urls:
                logger.warning("No valid Quip document URLs provided")
                return {}
            
            logger.info(f"Processing {len(document_urls)} Quip documents: {document_urls}")
            documents = self.get_documents(document_urls)
            
            logger.info(f"Retrieved {len(documents)} documents from Quip")
            
            # Aggregate data from all documents
            all_text_content = ''
            all_markdown_content = ''
            
            for doc in documents:
                text_content = doc.get('text_content', '')
                markdown_content = doc.get('markdown_content', '')
                
                if text_content:
                    all_text_content += text_content + '\n\n'
                if markdown_content:
                    all_markdown_content += markdown_content + '\n\n'
            
            aggregated_data = {
                'documents': documents,
                'total_documents': len(documents),
                'total_word_count': sum(doc.get('metadata', {}).get('word_count', 0) for doc in documents),
                'document_titles': [doc.get('title', 'Untitled') for doc in documents],
                'all_text_content': all_text_content.strip(),
                'all_markdown_content': all_markdown_content.strip()
            }
            
            logger.info(f"Aggregated data: {aggregated_data['total_documents']} documents, "
                       f"{aggregated_data['total_word_count']} words")
            logger.info(f"Combined text length: {len(aggregated_data['all_text_content'])}")
            
            return aggregated_data
            
        except Exception as e:
            logger.error(f"Failed to process documents: {str(e)}")
            return {}
    
    def __del__(self):
        """Cleanup resources"""
        try:
            if self.driver:
                self.driver.quit()
        except:
            pass
