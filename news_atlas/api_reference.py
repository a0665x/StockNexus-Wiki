"""English help for OpenAPI operations and a plain-text view for HTTP clients."""

TAG_HELP = {
    'Research context': 'Use an allowed host to read cached evidence without provider requests or inference. The end timestamp is exclusive.',
    'Wiki': 'Writes require a trusted local peer and matching Origin and Host. Configure additional allowed origins with NEWS_ATLAS_WIKI_ORIGINS.',
    'Projects': 'Use an allowed local host. JSON requests accept up to 200,000 bytes. File uploads use a separate binary limit.',
    'Chat': 'Use a local or authorized same-origin session. The host bridge accepts up to 32 MiB per request. Keep session tokens and owner capabilities private.',
}

NOTES = {
    'get_status': 'Check database counts and whether Massive credentials are configured. The key itself is never returned.',
    'get_capabilities': 'Follow agent_workflows to discover scenarios and openapi to resolve their operation IDs. Check browser_only before attempting UI actions.',
    'get_article_observations': 'Supply the canonical 24-character article ID. Each stored observation retains its provider and may lack graph annotations.',
    'filter_graph': 'Supply a graph and optional filters. Use the returned graph as input to exploration or timeline aggregation.',
    'list_channels': 'Use the returned channel IDs to filter a graph. Only custom channels can be edited or removed.',
    'list_snapshots': 'Select an id from snapshots and pass it to get_snapshot to retrieve the full graph.',
    'get_snapshot': 'Use the saved id to load the frozen graph, channels and view without contacting news providers.',
    'arena_catalog': 'Choose an available runtime and a model ID from its models list. Supply a custom ID only when manualModel is true.',
    'arena_library': 'Choose an instrument from the database catalog. Select up to eight nodes from library.news or library.wiki and pass their book and id to arena_start.',
    'arena_packet': 'Preview source records and research context for an instrument. Starting a hearing freezes a new packet using the topic and selected materials.',
    'arena_runs': 'Find a hearing by instrument, topic or status. Use its id to read the full record or follow events.',
    'arena_run': 'Read the current state by hearing id. At awaiting_review, submit judges separately. For a partial result, inspect failed turns before using the verdicts.',
    'arena_review': 'Wait for a protocol 3 hearing to reach awaiting_review. Supply its id, a new requestId and judge seats only. Review retains the language chosen at the start.',
    'arena_cancel': 'Stop a running hearing or one awaiting review. Read the hearing again to confirm its status. Disconnecting from the event stream alone does not cancel it.',
    'arena_observe': 'Ask a model about a snapshot of the hearing. This consumes model capacity without changing arguments or ballots.',
    'cancel_document_segmentation': 'Supply the job_id of the foreground call. For a background job, use document_job_cancel with its id.',
    'document_job_cancel': 'Stop the selected background job by id. Inspect the last checkpoint with list_document_jobs before resuming.',
    'document_job_archive': 'Archive a completed or stopped draft by id. Cancel active work first. This does not publish the draft.',
}

# Operations registered in families still need individual instructions.
GROUP_HELP = {
    'read_database_catalog': ('List locally known instruments', 'Select an exact instrument and inspect articles, wiki_available, l1_version and l2_runs before reading evidence.'),
    'read_database_news': ('Read cached news for an instrument', 'Filter by publication time and optional literal query. Use the same exclusive UTC end and days on every page. Pass next_offset as offset until null.'),
    'read_database_related': ('Find reports related to a cached article', 'Use an id from read_database_news and the same instrument. Shared symbols, entities or topics explain matches. For saved graph edges use the graph APIs.'),
    'read_database_prices': ('Read cached price changes', 'Uses the latest cached adjusted closes for complete date buckets. Check status and actual coverage. Missing prices do not imply zero change.'),
    'read_database_l1': ('Retrieve L1 evidence as known at the cutoff', 'Supply a topic query or use overview. Check truncation at 24 opinions. Use read_versioned_graph for full pagination.'),
    'read_database_l2': ('List saved L2 research or read a frozen run', 'Page by creation time or pass an id to retrieve its original snapshot. An id lookup ignores the listing window.'),

    'read_project_catalog': ('List research projects and eligible sources', 'Use the selected project id as project in later calls. Inspect available news sources and L1 versions before configuring links.'),
    'read_project_status': ('Check a project and its work queue', 'Read source membership, pending changes and job states. Wait for semantic processing before starting L1.'),
    'read_project_graph': ('Read the project L1 graph', 'Inspect published viewpoints and taxonomy. Follow cited revisions with read_project_article.'),
    'read_project_documents': ('Read the project document graph', 'Inspect document structure and select the project files that should contribute to research.'),
    'read_project_progress': ('Check active semantic model calls', 'Inspect the current job_id, calls and concurrency limit. Use project status to confirm completion.'),
    'read_project_folders': ('Browse approved host folders', 'Omit path to list roots. Pass a returned path to browse its children. Browsing does not grant a project access.'),
    'read_project_semantic': ('Read verified semantic nodes and links', 'Request draft=1 to inspect work in progress. Use generation and after to resume incremental reads.'),
    'read_project_research': ('Read project studies, runs or job status', 'Use kind=runs for the list. For kind=job or kind=run supply the corresponding id. Read payload.run_id from the completed job.'),
    'read_project_article': ('Resolve a project citation', 'Use the article revision id from a project L1 citation to retrieve the exact evidence.'),
    'read_project_original': ('Download an original project file', 'Pass the file hash and project id. The response is PDF or plain text. The optional name sets the download filename.'),

    'write_project_choose_folder': ('Grant access to a selected host folder', 'Pass an explicitly selected path. Treat the returned grant as private and send it as folder_grant when creating or reconnecting the project.'),
    'write_project_reconnect': ('Reconnect an imported project', 'Use a fresh folder_grant for a detached imported project. Scan the folder and review changes before analysis.'),
    'write_project_configure': ('Update project settings and sources', 'Submit only the intended changes. news_l1 pins independent copies of selected stock Wiki versions for project research.'),
    'write_project_taxonomy': ('Rename or merge a project category', 'Supply term and the latest expected_revision. Choose label for a rename or merge_into for a merge. Reload the taxonomy on conflict.'),
    'write_project_scan': ('Synchronize project files', 'Scan the authorized source and inspect pending changes. This step does not start semantic analysis.'),
    'write_project_remove': ('Remove an uploaded project file', 'Only upload-mode projects accept removal. Verify the project and relative path before submitting.'),
    'write_project_update': ('Start document semantic analysis', 'Freezes the selected files. Reading, passage batches and relation checks share 1 to 10 workers, default 5. Poll project status and progress. Start L1 separately.'),
    'write_project_cancel': ('Cancel project semantic analysis', 'Supply the project id and verify semantic job status before starting another update.'),
    'write_project_wiki_start': ('Start a project L1 build', 'Build from verified files after exclusions. Use retry_empty only to rebuild a previous source-only result. Poll project status.'),
    'write_project_wiki_cancel': ('Cancel the project L1 build', 'Stop the project Wiki job and check the latest published graph before resuming research.'),
    'write_project_research_preview': ('Preview evidence for a project question', 'Review the selected scope, available L1 opinions and pinned evidence before submitting a model job.'),
    'write_project_research': ('Start project L2 research', 'Freeze the available project L1 and selected news L1 copies. Poll read_project_research with kind=job and the returned job_id.'),
    'write_project_research_cancel': ('Stop project L2 research', 'Cancel active research for the project. Check the original job id with kind=job.'),

    'chat_status': ('Check the host Chat bridge', 'Check ready and wiki_ready before opening a session or starting a model workflow.'),
    'chat_models': ('List Chat models', 'Display each model name and send its id to chat_turn. Wiki jobs use the same Codex catalog.'),
    'chat_session': ('Open a Chat session', 'Select news, wiki or project. A project session requires project. Keep token private and retain owner only to reopen the same history.'),
    'chat_sync': ('Synchronize context and acknowledge commands', 'Supply context.revision, the current selection and optional graph. Continue polling commands during a turn and acknowledge each command by id.'),
    'chat_turn': ('Send a message and stream the answer', 'Synchronize context first. Read NDJSON events through done or error. Save the conversation id and check cancelled before accepting the answer.'),
    'chat_history': ('List conversations for this owner', 'Send an empty JSON object with the session bearer token. The result is scoped to the session surface and project.'),
    'chat_conversation': ('Open or delete a conversation', 'Use an id from chat_history and action open to retrieve messages. Use delete only for an explicitly requested removal. Stop active turns first.'),
    'chat_cancel': ('Cancel the active Chat turn', 'Send an empty JSON object with the session bearer token and wait for the stream to close.'),
    'chat_reset': ('Start a fresh conversation', 'Stop any active turn first. Send an empty JSON object to reset the current thread and retain earlier conversations.'),

    'wiki_get_status': ('Check Wiki readiness and available data', 'Inspect writable, bridge_ready, instruments, news_databases and document_collections before planning a build.'),
    'wiki_get_models': ('List models eligible for Wiki jobs', 'Choose a model id from the same Codex catalog as Chat and check its supported reasoning efforts before creating a plan.'),
    'wiki_get_graph': ('Read a Wiki graph or synchronize updates', 'Pin version for consistent reads. With sync=1 send the previous token as since and handle full, delta or unchanged responses.'),
    'wiki_get_jobs': ('Check L1 jobs and coverage', 'Match job_id to an id in jobs or classification_jobs. Use view=compact for polling. Inspect errors and coverage before consuming a new version.'),
    'wiki_get_article': ('Retrieve an exact Wiki source revision', 'Send the article_revision_id from a citation as id together with its instrument.'),
    'wiki_get_node': ('Read the evidence and lineage of a Wiki node', 'Use a node id and optional version. Set price_horizon to 1, 3, 5 or 7 trading days for cached market observations.'),
    'wiki_get_markdown': ('Export a Wiki as Markdown', 'Choose an instrument, optional version and lang. Read the markdown field of the JSON response.'),
    'wiki_post_range-counts': ('Estimate evidence counts for a date range', 'Submit the intended scope and date_range. This preview does not reserve a plan or start a model job.'),
    'wiki_post_plan': ('Preview an L1 build', 'Select a Wiki model and input scope. For existing stock news use news_db=true and scope=global. Inspect next_batch and expires_in before using plan_id.'),
    'wiki_post_jobs': ('Start a reviewed L1 plan', 'Submit plan_id within ten minutes. A noop with no job_id needs no polling. Otherwise follow job_id in wiki_get_jobs. Set continuous only for authorized ongoing maintenance.'),
    'wiki_post_apply': ('Apply updated L1 build settings', 'Send the reviewed settings body. Existing work may be replaced and resumed. Check resumed and job_id before submitting any further work.'),
    'wiki_post_configure': ('Configure Wiki maintenance', 'Provide instrument and enabled. Stop active work before changing model or reasoning_effort. Enabling maintenance can schedule future inference.'),
    'wiki_post_cancel': ('Cancel an L1 job', 'Send instrument and job_id. This also stops active L1 classification for the instrument. Use wiki_post_stop to disable ongoing maintenance.'),
    'wiki_post_stop': ('Pause all L1 maintenance for an instrument', 'Stop queued and running compilation and classification. Disable automatic catch-up and watching. Published versions and L2 results remain available.'),
    'wiki_post_resume': ('Resume L1 maintenance', 'Resume from the stored configuration. Check coverage and classification status before starting another job.'),

    'read_comparison_candidates': ('Find viewpoints for comparison', 'Filter by q and paginate with offset. Select two distinct ref values for compare_saved_viewpoints.'),
    'read_comparisons': ('List viewpoint comparisons', 'Page through the latest jobs with offset. Use a completed comparison_id to read the report.'),
    'read_comparison': ('Read a viewpoint comparison', 'Supply the instrument and comparison_id as id. Inspect both inputs, verdict and citations.'),
    'read_research_availability': ('Check whether L2 research can start', 'Wait if busy. Inspect active_job before starting a duplicate question.'),
    'read_research_job': ('Poll an L2 or comparison job', 'Pass job_id as id. On completion use payload.run_id or payload.comparison_id. On failure report the error.'),
    'read_research_runs': ('List saved research runs', 'Choose a run id for this instrument to retrieve its frozen evidence and result.'),
    'read_research_run': ('Read a saved L2 result', 'Pass the run id to retrieve its original evidence bundle and the current evidence epochs.'),
    'read_research_lenses': ('List saved research lenses', 'Inspect mode, revision and refresh_state. Only live lenses can be refreshed.'),
    'read_research_taxonomy': ('Read the research taxonomy', 'Retain revision_id and the current terms for any reviewed update.'),
    'write_research_query': ('Submit an L2 question', 'Check availability first. Supply the question as query and poll read_research_job with the returned job_id, including when a previous job is reused.'),
    'write_research_refresh': ('Refresh a live lens', 'Supply lens_id and expected_revision. If status is unchanged, use run_id directly. Otherwise poll by job_id.'),
    'write_research_save': ('Save a research lens', 'Supply a run_id and choose pinned for a frozen snapshot or live for authorized ongoing refresh. Retain the returned id and revision.'),
    'write_research_source-status': ('Record a correction or retraction', 'Supply an exact revision_id, status and reason. Existing saved runs retain their original snapshot.'),
    'write_research_candidate': ('Propose a classification term', 'Submit text and facet. Inspect matches or the returned candidate before editing the official taxonomy.'),
    'write_research_taxonomy': ('Update research classifications', 'Submit the complete reviewed terms and expected_revision from read_research_taxonomy. Reload on revision conflict.'),
}

TEXT_PATH = '/docs/agent.txt'


def body_fields(spec, schema):
    """List top-level request fields. Preserve alternative request shapes."""
    if '$ref' in schema:
        schema = spec['components']['schemas'][schema['$ref'].split('/')[-1]]
    if 'oneOf' in schema:
        return ' OR '.join(body_fields(spec, option) for option in schema['oneOf'])
    if 'properties' not in schema:
        return ''
    required = schema.get('required', [])
    return '{' + ', '.join(key + ('*' if key in required else '') for key in schema['properties']) + '}'


def plain_text(spec):
    """Render only public contract metadata. Never include live data or credentials."""
    lines = [
        f"StockNexus Wiki HTTP API {spec['info']['version']}",
        "GET /openapi.json for complete schemas, limits and errors.",
        "GET /api/agent/workflows for conditional sequences keyed by operation ID.",
        "Start with GET /api/context/catalog for cached research.",
        "Use the authorized server origin. If required, set Origin to the scheme and host including the port.",
        "An asterisk marks a required field. For JSON requests, {} means send an empty object.",
        "Check possible effects before acting. A successful submission may still require polling.",
        "Read NDJSON one line at a time and SSE one event at a time. Check final status before reporting success.",
    ]
    lines.extend(f"{tag['name']}: {tag['description']}" for tag in spec.get('tags', []) if tag.get('description'))
    for path, methods in spec['paths'].items():
        for method, op in methods.items():
            lines.extend(['', f"{method.upper()} {path} [{op['operationId']}]", op['summary'], op['description']])
            for location in ('path', 'query', 'header'):
                names = [p['name'] + ('*' if p.get('required') else '')
                         for p in op.get('parameters', []) if p['in'] == location]
                if names:
                    lines.append(location.capitalize() + ' parameters: ' + ', '.join(names))
            if op.get('security') == [{'ChatSession': []}]:
                lines.append('Authorization: Bearer <token from POST /api/chat/session>')
            for media, content in op.get('requestBody', {}).get('content', {}).items():
                fields = body_fields(spec, content['schema'])
                lines.append(f'Request: {media} {fields}'.rstrip())
            for code, response in op['responses'].items():
                if code.startswith('2') or code == '410':
                    media = ', '.join(response.get('content', {}))
                    lines.append(f'Response: {code} {media}'.rstrip())
            effects = [name for name, enabled in op['x-agent'].items() if enabled]
            lines.append('Possible effects: ' + (', '.join(effects) or 'none flagged'))
    return '\n'.join(lines) + '\n'
