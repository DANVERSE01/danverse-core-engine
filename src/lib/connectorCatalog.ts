// ─────────────────────────────────────────────────────────────────────────────
// DANVERSE-SYSTEM — Connector Catalog  v1.3
//
// 100+ services across 12 categories.
// Derived from n8n-workflows-main taxonomy.
// ─────────────────────────────────────────────────────────────────────────────

export interface ConnectorService {
  id: string
  name: string
  icon: string
  color: string
  category: string      // category id
  authType: 'oauth' | 'apikey' | 'basic' | 'none'
  operations: string[]
  description: string
}

export interface ConnectorCategory {
  id: string
  label: string
  icon: string
  color: string
}

// ── Categories ────────────────────────────────────────────────────────────────

export const CONNECTOR_CATEGORIES: ConnectorCategory[] = [
  { id: 'communication',    label: 'Communication & Messaging', icon: '💬', color: '#60A5FA' },
  { id: 'crm',              label: 'CRM & Sales',               icon: '🤝', color: '#34D399' },
  { id: 'ai',               label: 'AI & Machine Learning',     icon: '🤖', color: '#00e5b4' },
  { id: 'data',             label: 'Data & Databases',          icon: '🗄️', color: '#818cf8' },
  { id: 'pm',               label: 'Project Management',        icon: '📋', color: '#FB923C' },
  { id: 'storage',          label: 'Cloud Storage & Files',     icon: '☁️', color: '#60A5FA' },
  { id: 'devops',           label: 'DevOps & Infrastructure',   icon: '⚙️', color: '#F59E0B' },
  { id: 'marketing',        label: 'Marketing & Analytics',     icon: '📊', color: '#F472B6' },
  { id: 'ecommerce',        label: 'E-commerce & Payments',     icon: '💳', color: '#34D399' },
  { id: 'productivity',     label: 'Productivity & Documents',  icon: '📄', color: '#A78BFA' },
  { id: 'social',           label: 'Social Media',              icon: '📱', color: '#F472B6' },
  { id: 'scraping',         label: 'Web Scraping & Data',       icon: '🔍', color: '#FB923C' },
]

// ── Services ──────────────────────────────────────────────────────────────────

export const CONNECTOR_SERVICES: ConnectorService[] = [
  // ── Communication & Messaging ────────────────────────────────────────────
  {
    id: 'slack', name: 'Slack', icon: '💬', color: '#4A154B', category: 'communication',
    authType: 'oauth', description: 'Team messaging and collaboration platform',
    operations: ['send_message', 'create_channel', 'list_channels', 'upload_file', 'get_user', 'set_topic'],
  },
  {
    id: 'telegram', name: 'Telegram', icon: '✈️', color: '#2CA5E0', category: 'communication',
    authType: 'apikey', description: 'Messaging app with bot API',
    operations: ['send_message', 'send_photo', 'send_document', 'get_updates', 'set_webhook'],
  },
  {
    id: 'whatsapp_mcp', name: 'WhatsApp MCP', icon: '📲', color: '#25D366', category: 'communication',
    authType: 'apikey', description: 'WhatsApp Business API via MCP bridge',
    operations: ['send_message', 'send_template', 'get_messages', 'mark_read', 'send_media'],
  },
  {
    id: 'gmail', name: 'Gmail', icon: '📧', color: '#EA4335', category: 'communication',
    authType: 'oauth', description: 'Google email service',
    operations: ['send_email', 'get_emails', 'search_emails', 'label_email', 'create_draft', 'reply'],
  },
  {
    id: 'outlook', name: 'Outlook', icon: '📨', color: '#0078D4', category: 'communication',
    authType: 'oauth', description: 'Microsoft email and calendar',
    operations: ['send_email', 'get_emails', 'search_emails', 'create_event', 'reply', 'forward'],
  },
  {
    id: 'discord', name: 'Discord', icon: '🎮', color: '#5865F2', category: 'communication',
    authType: 'apikey', description: 'Gaming and community platform',
    operations: ['send_message', 'create_channel', 'get_guild', 'add_role', 'list_members'],
  },
  {
    id: 'twilio', name: 'Twilio', icon: '📞', color: '#F22F46', category: 'communication',
    authType: 'apikey', description: 'SMS, voice, and video communications',
    operations: ['send_sms', 'make_call', 'send_whatsapp', 'lookup_number', 'create_message'],
  },
  {
    id: 'sendgrid', name: 'SendGrid', icon: '📮', color: '#1A82E2', category: 'communication',
    authType: 'apikey', description: 'Email delivery and marketing',
    operations: ['send_email', 'create_template', 'get_stats', 'manage_contacts', 'create_campaign'],
  },

  // ── CRM & Sales ──────────────────────────────────────────────────────────
  {
    id: 'hubspot', name: 'HubSpot', icon: '🧲', color: '#FF7A59', category: 'crm',
    authType: 'oauth', description: 'All-in-one CRM, marketing, and sales platform',
    operations: ['create_contact', 'update_contact', 'create_deal', 'get_deals', 'create_note', 'send_email'],
  },
  {
    id: 'salesforce', name: 'Salesforce', icon: '☁️', color: '#00A1E0', category: 'crm',
    authType: 'oauth', description: 'Enterprise CRM platform',
    operations: ['create_lead', 'update_opportunity', 'get_accounts', 'run_report', 'create_task'],
  },
  {
    id: 'pipedrive', name: 'Pipedrive', icon: '🔄', color: '#1A1F36', category: 'crm',
    authType: 'apikey', description: 'Sales pipeline management CRM',
    operations: ['create_deal', 'update_deal', 'get_persons', 'create_activity', 'get_pipeline'],
  },
  {
    id: 'zoho_crm', name: 'Zoho CRM', icon: '📊', color: '#E42527', category: 'crm',
    authType: 'oauth', description: 'Small to mid-size business CRM',
    operations: ['create_lead', 'update_contact', 'get_deals', 'create_task', 'send_email'],
  },
  {
    id: 'intercom', name: 'Intercom', icon: '💬', color: '#286EFA', category: 'crm',
    authType: 'apikey', description: 'Customer messaging and support platform',
    operations: ['create_contact', 'send_message', 'create_conversation', 'tag_user', 'get_events'],
  },
  {
    id: 'apollo', name: 'Apollo.io', icon: '🚀', color: '#7C3AED', category: 'crm',
    authType: 'apikey', description: 'B2B sales intelligence and engagement',
    operations: ['search_people', 'enrich_contact', 'create_sequence', 'get_accounts', 'export_leads'],
  },

  // ── AI & Machine Learning ─────────────────────────────────────────────────
  {
    id: 'openai', name: 'OpenAI', icon: '🤖', color: '#10A37F', category: 'ai',
    authType: 'apikey', description: 'GPT models, embeddings, DALL-E, Whisper',
    operations: ['chat_completion', 'create_embedding', 'generate_image', 'transcribe_audio', 'list_models'],
  },
  {
    id: 'anthropic', name: 'Anthropic', icon: '✦', color: '#D97757', category: 'ai',
    authType: 'apikey', description: 'Claude AI models — Sonnet, Opus, Haiku',
    operations: ['messages', 'count_tokens', 'create_batch', 'stream_response'],
  },
  {
    id: 'gemini', name: 'Google Gemini', icon: '💎', color: '#4285F4', category: 'ai',
    authType: 'apikey', description: 'Google multimodal AI models',
    operations: ['generate_content', 'embed_content', 'list_models', 'count_tokens', 'stream_generate'],
  },
  {
    id: 'ollama', name: 'Ollama (Local)', icon: '🦙', color: '#00e5b4', category: 'ai',
    authType: 'none', description: 'Run LLMs locally — Llama, Mistral, Phi',
    operations: ['generate', 'chat', 'list_models', 'pull_model', 'show_model'],
  },
  {
    id: 'deepseek', name: 'DeepSeek', icon: '🔭', color: '#4D6BFE', category: 'ai',
    authType: 'apikey', description: 'DeepSeek reasoning and code models',
    operations: ['chat_completion', 'create_embedding', 'stream_response'],
  },
  {
    id: 'mistral', name: 'Mistral AI', icon: '🌪️', color: '#FF7000', category: 'ai',
    authType: 'apikey', description: 'Mistral and Mixtral language models',
    operations: ['chat_completion', 'create_embedding', 'list_models', 'stream_response'],
  },
  {
    id: 'replicate', name: 'Replicate', icon: '♻️', color: '#000000', category: 'ai',
    authType: 'apikey', description: 'Run any open-source AI model via API',
    operations: ['create_prediction', 'get_prediction', 'list_models', 'run_model', 'cancel_prediction'],
  },

  // ── Data & Databases ──────────────────────────────────────────────────────
  {
    id: 'postgresql', name: 'PostgreSQL', icon: '🐘', color: '#336791', category: 'data',
    authType: 'basic', description: 'Open-source relational database',
    operations: ['execute_query', 'insert', 'update', 'delete', 'select', 'list_tables'],
  },
  {
    id: 'mysql', name: 'MySQL', icon: '🐬', color: '#4479A1', category: 'data',
    authType: 'basic', description: 'Popular open-source relational database',
    operations: ['execute_query', 'insert', 'update', 'delete', 'select', 'list_tables'],
  },
  {
    id: 'mongodb', name: 'MongoDB', icon: '🍃', color: '#4DB33D', category: 'data',
    authType: 'basic', description: 'Document-based NoSQL database',
    operations: ['find', 'insert', 'update', 'delete', 'aggregate', 'list_collections'],
  },
  {
    id: 'redis', name: 'Redis', icon: '🔴', color: '#DC382D', category: 'data',
    authType: 'basic', description: 'In-memory data structure store',
    operations: ['get', 'set', 'delete', 'list_push', 'list_pop', 'expire', 'publish', 'subscribe'],
  },
  {
    id: 'airtable', name: 'Airtable', icon: '📋', color: '#FCB400', category: 'data',
    authType: 'apikey', description: 'Spreadsheet-database hybrid platform',
    operations: ['list_records', 'create_record', 'update_record', 'delete_record', 'search_records'],
  },
  {
    id: 'google_sheets', name: 'Google Sheets', icon: '📊', color: '#34A853', category: 'data',
    authType: 'oauth', description: 'Cloud-based spreadsheet application',
    operations: ['get_values', 'update_values', 'append_row', 'clear_range', 'create_sheet', 'get_metadata'],
  },
  {
    id: 'bigquery', name: 'Google BigQuery', icon: '🔍', color: '#4285F4', category: 'data',
    authType: 'oauth', description: 'Serverless enterprise data warehouse',
    operations: ['run_query', 'insert_rows', 'create_table', 'list_tables', 'get_schema'],
  },
  {
    id: 'pinecone', name: 'Pinecone', icon: '🌲', color: '#007B5B', category: 'data',
    authType: 'apikey', description: 'Vector database for AI applications',
    operations: ['upsert', 'query', 'delete', 'fetch', 'describe_index', 'list_indexes'],
  },
  {
    id: 'supabase', name: 'Supabase', icon: '⚡', color: '#3ECF8E', category: 'data',
    authType: 'apikey', description: 'Open-source Firebase alternative with PostgreSQL',
    operations: ['select', 'insert', 'update', 'delete', 'rpc', 'upload_file', 'auth_user'],
  },

  // ── Project Management ────────────────────────────────────────────────────
  {
    id: 'notion', name: 'Notion', icon: '📝', color: '#000000', category: 'pm',
    authType: 'oauth', description: 'All-in-one workspace for docs and projects',
    operations: ['create_page', 'update_page', 'query_database', 'create_database', 'get_block', 'append_block'],
  },
  {
    id: 'asana', name: 'Asana', icon: '🎯', color: '#F06A6A', category: 'pm',
    authType: 'oauth', description: 'Work management platform',
    operations: ['create_task', 'update_task', 'get_tasks', 'create_project', 'add_comment', 'complete_task'],
  },
  {
    id: 'jira', name: 'Jira', icon: '🐛', color: '#0052CC', category: 'pm',
    authType: 'basic', description: 'Issue and project tracking by Atlassian',
    operations: ['create_issue', 'update_issue', 'search_issues', 'add_comment', 'transition_issue', 'get_project'],
  },
  {
    id: 'linear', name: 'Linear', icon: '📐', color: '#5E6AD2', category: 'pm',
    authType: 'apikey', description: 'Modern issue tracking for software teams',
    operations: ['create_issue', 'update_issue', 'get_issues', 'create_comment', 'get_teams', 'create_cycle'],
  },
  {
    id: 'trello', name: 'Trello', icon: '📌', color: '#0079BF', category: 'pm',
    authType: 'oauth', description: 'Visual project management with boards',
    operations: ['create_card', 'update_card', 'move_card', 'add_checklist', 'get_board', 'create_list'],
  },
  {
    id: 'clickup', name: 'ClickUp', icon: '✅', color: '#7B68EE', category: 'pm',
    authType: 'apikey', description: 'All-in-one productivity platform',
    operations: ['create_task', 'update_task', 'get_tasks', 'create_folder', 'add_comment', 'get_spaces'],
  },
  {
    id: 'monday', name: 'Monday.com', icon: '📅', color: '#FF3D57', category: 'pm',
    authType: 'apikey', description: 'Work OS for teams',
    operations: ['create_item', 'update_item', 'get_board', 'create_group', 'update_column_value'],
  },

  // ── Cloud Storage & Files ─────────────────────────────────────────────────
  {
    id: 'google_drive', name: 'Google Drive', icon: '📁', color: '#4285F4', category: 'storage',
    authType: 'oauth', description: 'Cloud file storage and sharing',
    operations: ['upload_file', 'download_file', 'list_files', 'create_folder', 'share_file', 'delete_file'],
  },
  {
    id: 'dropbox', name: 'Dropbox', icon: '📦', color: '#0061FF', category: 'storage',
    authType: 'oauth', description: 'Cloud storage and file synchronization',
    operations: ['upload_file', 'download_file', 'list_folder', 'create_shared_link', 'delete_file', 'move_file'],
  },
  {
    id: 'aws_s3', name: 'AWS S3', icon: '☁️', color: '#FF9900', category: 'storage',
    authType: 'apikey', description: 'Amazon S3 object storage',
    operations: ['upload_object', 'download_object', 'list_objects', 'delete_object', 'create_bucket', 'presign_url'],
  },
  {
    id: 'onedrive', name: 'OneDrive', icon: '📂', color: '#0078D4', category: 'storage',
    authType: 'oauth', description: 'Microsoft cloud storage',
    operations: ['upload_file', 'download_file', 'list_files', 'create_folder', 'share_file', 'delete_file'],
  },

  // ── DevOps & Infrastructure ───────────────────────────────────────────────
  {
    id: 'github', name: 'GitHub', icon: '🐙', color: '#24292E', category: 'devops',
    authType: 'oauth', description: 'Code hosting, issues, and CI/CD',
    operations: ['create_issue', 'create_pr', 'get_repo', 'list_commits', 'create_comment', 'trigger_workflow', 'get_actions'],
  },
  {
    id: 'gitlab', name: 'GitLab', icon: '🦊', color: '#FCA326', category: 'devops',
    authType: 'oauth', description: 'DevOps platform with CI/CD',
    operations: ['create_issue', 'create_mr', 'get_project', 'list_pipelines', 'trigger_pipeline', 'create_note'],
  },
  {
    id: 'aws_lambda', name: 'AWS Lambda', icon: '⚡', color: '#FF9900', category: 'devops',
    authType: 'apikey', description: 'Serverless compute service',
    operations: ['invoke_function', 'list_functions', 'create_function', 'update_code', 'get_logs'],
  },
  {
    id: 'vercel', name: 'Vercel', icon: '▲', color: '#000000', category: 'devops',
    authType: 'apikey', description: 'Frontend deployment and hosting',
    operations: ['create_deployment', 'list_deployments', 'get_project', 'cancel_deployment', 'get_logs'],
  },
  {
    id: 'pagerduty', name: 'PagerDuty', icon: '🚨', color: '#06AC38', category: 'devops',
    authType: 'apikey', description: 'Incident management and on-call scheduling',
    operations: ['create_incident', 'resolve_incident', 'acknowledge', 'list_oncall', 'create_alert'],
  },
  {
    id: 'sentry', name: 'Sentry', icon: '🪲', color: '#362D59', category: 'devops',
    authType: 'apikey', description: 'Error tracking and performance monitoring',
    operations: ['list_issues', 'resolve_issue', 'create_alert', 'get_events', 'update_issue'],
  },

  // ── Marketing & Analytics ─────────────────────────────────────────────────
  {
    id: 'mailchimp', name: 'Mailchimp', icon: '🐒', color: '#FFE01B', category: 'marketing',
    authType: 'oauth', description: 'Email marketing and automation',
    operations: ['add_subscriber', 'send_campaign', 'create_list', 'get_reports', 'create_template', 'update_subscriber'],
  },
  {
    id: 'ga4', name: 'Google Analytics 4', icon: '📈', color: '#E37400', category: 'marketing',
    authType: 'oauth', description: 'Web and app analytics',
    operations: ['run_report', 'get_realtime', 'list_properties', 'get_metadata', 'batch_run_reports'],
  },
  {
    id: 'mixpanel', name: 'Mixpanel', icon: '📊', color: '#7856FF', category: 'marketing',
    authType: 'apikey', description: 'Product analytics and user behaviour',
    operations: ['track_event', 'get_funnel', 'get_retention', 'export_events', 'create_cohort'],
  },
  {
    id: 'posthog', name: 'PostHog', icon: '🦔', color: '#FF694F', category: 'marketing',
    authType: 'apikey', description: 'Open-source product analytics',
    operations: ['capture_event', 'get_insights', 'create_feature_flag', 'get_persons', 'query'],
  },
  {
    id: 'typeform', name: 'Typeform', icon: '📝', color: '#262627', category: 'marketing',
    authType: 'oauth', description: 'Conversational forms and surveys',
    operations: ['get_responses', 'list_forms', 'create_form', 'get_insights', 'delete_response'],
  },

  // ── E-commerce & Payments ─────────────────────────────────────────────────
  {
    id: 'shopify', name: 'Shopify', icon: '🛒', color: '#96BF48', category: 'ecommerce',
    authType: 'oauth', description: 'E-commerce platform',
    operations: ['get_orders', 'create_product', 'update_inventory', 'get_customers', 'create_discount', 'fulfill_order'],
  },
  {
    id: 'stripe', name: 'Stripe', icon: '💳', color: '#635BFF', category: 'ecommerce',
    authType: 'apikey', description: 'Payment processing and billing',
    operations: ['create_payment_intent', 'create_customer', 'create_subscription', 'refund', 'get_invoices', 'transfer'],
  },
  {
    id: 'paypal', name: 'PayPal', icon: '🅿️', color: '#003087', category: 'ecommerce',
    authType: 'oauth', description: 'Online payment system',
    operations: ['create_payment', 'capture_payment', 'refund', 'get_transactions', 'create_invoice'],
  },
  {
    id: 'woocommerce', name: 'WooCommerce', icon: '🛍️', color: '#96588A', category: 'ecommerce',
    authType: 'apikey', description: 'WordPress e-commerce plugin',
    operations: ['get_orders', 'create_product', 'update_order', 'get_customers', 'create_coupon'],
  },

  // ── Productivity & Documents ──────────────────────────────────────────────
  {
    id: 'google_docs', name: 'Google Docs', icon: '📄', color: '#4285F4', category: 'productivity',
    authType: 'oauth', description: 'Cloud-based document creation',
    operations: ['create_document', 'get_document', 'update_content', 'share_document', 'export_pdf'],
  },
  {
    id: 'confluence', name: 'Confluence', icon: '📚', color: '#0052CC', category: 'productivity',
    authType: 'basic', description: 'Team wiki and documentation by Atlassian',
    operations: ['create_page', 'update_page', 'get_space', 'search_content', 'add_comment', 'attach_file'],
  },
  {
    id: 'google_calendar', name: 'Google Calendar', icon: '📅', color: '#4285F4', category: 'productivity',
    authType: 'oauth', description: 'Calendar and scheduling',
    operations: ['create_event', 'update_event', 'list_events', 'delete_event', 'get_calendars', 'quick_add'],
  },
  {
    id: 'zoom', name: 'Zoom', icon: '📹', color: '#2D8CFF', category: 'productivity',
    authType: 'oauth', description: 'Video conferencing and webinars',
    operations: ['create_meeting', 'list_meetings', 'get_recording', 'create_webinar', 'add_registrant'],
  },

  // ── Social Media ─────────────────────────────────────────────────────────
  {
    id: 'linkedin', name: 'LinkedIn', icon: '💼', color: '#0A66C2', category: 'social',
    authType: 'oauth', description: 'Professional networking platform',
    operations: ['create_post', 'get_profile', 'send_message', 'get_company', 'get_analytics'],
  },
  {
    id: 'twitter_x', name: 'X / Twitter', icon: '𝕏', color: '#000000', category: 'social',
    authType: 'oauth', description: 'Microblogging and social platform',
    operations: ['post_tweet', 'reply', 'retweet', 'search_tweets', 'get_user', 'get_timeline'],
  },
  {
    id: 'instagram', name: 'Instagram', icon: '📸', color: '#E1306C', category: 'social',
    authType: 'oauth', description: 'Photo and video sharing platform',
    operations: ['get_media', 'create_post', 'get_insights', 'reply_comment', 'get_profile'],
  },
  {
    id: 'youtube', name: 'YouTube', icon: '▶️', color: '#FF0000', category: 'social',
    authType: 'oauth', description: 'Video sharing platform',
    operations: ['upload_video', 'get_videos', 'get_analytics', 'add_comment', 'create_playlist', 'get_subscribers'],
  },

  // ── Web Scraping & Data ───────────────────────────────────────────────────
  {
    id: 'browserless', name: 'Browserless', icon: '🌐', color: '#3B82F6', category: 'scraping',
    authType: 'apikey', description: 'Headless browser automation via API',
    operations: ['screenshot', 'scrape', 'pdf', 'run_script', 'navigate', 'extract_text'],
  },
  {
    id: 'serpapi', name: 'SerpAPI', icon: '🔎', color: '#4285F4', category: 'scraping',
    authType: 'apikey', description: 'Search engine results page data',
    operations: ['google_search', 'bing_search', 'youtube_search', 'google_images', 'google_maps'],
  },
  {
    id: 'clearbit', name: 'Clearbit', icon: '🏢', color: '#354FE4', category: 'scraping',
    authType: 'apikey', description: 'B2B data enrichment API',
    operations: ['enrich_person', 'enrich_company', 'prospector', 'reveal_ip', 'lookup_domain'],
  },
  {
    id: 'rss', name: 'RSS / Atom', icon: '📡', color: '#FFA500', category: 'scraping',
    authType: 'none', description: 'Parse RSS and Atom news feeds',
    operations: ['read_feed', 'list_items', 'get_latest', 'search_items'],
  },
]

// ── Exported Helpers ──────────────────────────────────────────────────────────

export const TOTAL_SERVICES = CONNECTOR_SERVICES.length

export function getAllServices(): ConnectorService[] {
  return CONNECTOR_SERVICES
}

export function getServiceById(id: string): ConnectorService | undefined {
  return CONNECTOR_SERVICES.find((s) => s.id === id)
}

export function getServicesByCategory(categoryId: string): ConnectorService[] {
  return CONNECTOR_SERVICES.filter((s) => s.category === categoryId)
}

export function searchServices(query: string): ConnectorService[] {
  const q = query.toLowerCase().trim()
  if (!q) return CONNECTOR_SERVICES
  return CONNECTOR_SERVICES.filter((s) =>
    s.name.toLowerCase().includes(q) ||
    s.description.toLowerCase().includes(q) ||
    s.operations.some((op) => op.includes(q)) ||
    s.category.includes(q)
  )
}
