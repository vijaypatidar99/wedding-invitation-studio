-- Default is resolved against each invitation's existing template.
ALTER TABLE invitations ADD COLUMN palette_id TEXT NOT NULL DEFAULT 'default'
CHECK (
  (template = 'royal-marigold' AND palette_id IN ('default','vermilion-ivory','emerald-antique')) OR
  (template = 'floral-pastel' AND palette_id IN ('default','lavender-pearl','peach-olive')) OR
  (template = 'classic-ivory' AND palette_id IN ('default','porcelain-navy','parchment-bordeaux')) OR
  (template = 'palace-arch' AND palette_id IN ('default','peacock-brass','indigo-silver')) OR
  (template = 'garden-courtyard' AND palette_id IN ('default','jasmine-moss','eucalyptus-stone')) OR
  (template = 'midnight-sangeet' AND palette_id IN ('default','aubergine-copper','forest-moonlight')) OR
  (template = 'heritage-block-print' AND palette_id IN ('default','indigo-cotton','madder-sand')) OR
  (template = 'lotus-sandstone' AND palette_id IN ('default','rose-quartz','clay-jasmine')) OR
  (template = 'monsoon-blue' AND palette_id IN ('default','teal-cloud','slate-mist')) OR
  (template = 'modern-editorial' AND palette_id IN ('default','ink-cobalt','linen-oxblood'))
);
