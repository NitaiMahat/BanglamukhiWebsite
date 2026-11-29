-- Support parent updates/deletes and staff history lookups as records accumulate.
create index activity_logs_actor_idx on public.activity_logs(actor);
create index customer_interactions_actor_idx on public.customer_interactions(actor);
create index follow_up_created_by_idx on public.follow_up_tasks(created_by);
create index inquiry_history_actor_idx on public.inquiry_history(actor);
create index product_categories_parent_idx on public.product_categories(parent_slug);
create index quotation_revisions_actor_idx on public.quotation_revisions(actor);
create index quotations_created_by_idx on public.quotations(created_by);
