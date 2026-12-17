export type Category = 'Cleanse' | 'Treat' | 'Moisturise' | 'Protect'
export type Product = {
  slug: string; name: string; short: string; category: Category
  line: string; description: string; story: string
  variants: { label: string; price: number }[]
  key: { name: string; note: string }[]
  inci: string; use: string; when: string; feel: string
  /** 1 = weightless, 5 = enveloping */
  richness: number
  ph: string; tone: string; ink: string; rating: number; reviews: number
  pairs: string[]; kind: 'pump' | 'dropper' | 'jar' | 'tube'
}

/* Sample catalogue. Prices, formulas, pH values and ratings are demonstration data. */
export const products: Product[] = [
  {
    slug: 'gentle-hydrating-cleanser', name: 'Gentle Hydrating Cleanser', short: 'Cleanser', category: 'Cleanse',
    line: 'Takes the day off. Leaves the skin alone.',
    description: 'A low-foam cream cleanser built on mild, sugar-derived surfactants and glycerin. It lifts sunscreen and city air without the tight feeling that usually follows.',
    story: 'Clean should feel like nothing at all.',
    variants: [{ label: '150 ml', price: 1490 }, { label: '300 ml refill', price: 2390 }],
    key: [{ name: 'Glycerin', note: 'A humectant that holds water at the surface.' }, { name: 'Coco-glucoside', note: 'A mild cleanser derived from sugar and coconut.' }, { name: 'Panthenol', note: 'Provitamin B5, for a soft after-feel.' }],
    inci: 'Aqua, Glycerin, Coco-Glucoside, Cetearyl Alcohol, Panthenol, Sodium Hyaluronate, Citric Acid, Phenoxyethanol',
    use: 'Massage one pump over damp skin for thirty seconds. Rinse with lukewarm water.', when: 'Morning and evening',
    feel: 'Milky, low foam', richness: 2, ph: '5.5', tone: '#DAD6CC', ink: '#262522', rating: 4.8, reviews: 214, pairs: ['vitamin-c-brightening-serum', 'barrier-repair-moisturizer', 'daily-sunscreen-spf-50'], kind: 'pump',
  },
  {
    slug: 'vitamin-c-brightening-serum', name: 'Vitamin C Brightening Serum', short: 'Vitamin C', category: 'Treat',
    line: 'Light, held in amber.',
    description: 'A water-light morning serum with a stabilised form of vitamin C. The amber glass is not decoration: vitamin C degrades in light, so the bottle is part of the formula.',
    story: 'The bottle is part of the formula.',
    variants: [{ label: '30 ml', price: 3290 }, { label: '15 ml travel', price: 1890 }],
    key: [{ name: 'Vitamin C', note: 'An antioxidant that helps skin look brighter and more even.' }, { name: 'Vitamin E', note: 'A classic companion to vitamin C.' }, { name: 'Hyaluronic acid', note: 'Binds water for a plumper look.' }],
    inci: 'Aqua, Ascorbyl Glucoside, Propanediol, Tocopherol, Sodium Hyaluronate, Glycerin, Sodium Citrate, Phenoxyethanol',
    use: 'Press four drops into clean, dry skin before moisturiser. Follow with sunscreen.', when: 'Morning',
    feel: 'Water-light, fast to settle', richness: 1, ph: '6.0', tone: '#D7B48C', ink: '#3A2411', rating: 4.7, reviews: 386, pairs: ['gentle-hydrating-cleanser', 'daily-sunscreen-spf-50', 'barrier-repair-moisturizer'], kind: 'dropper',
  },
  {
    slug: 'niacinamide-repair-serum', name: 'Niacinamide Repair Serum', short: 'Niacinamide', category: 'Treat',
    line: 'The quiet multitasker.',
    description: 'Vitamin B3 in a soft, milky base with zinc. It helps the look of pores and shine while staying gentle enough to sit beside almost anything else on your shelf.',
    story: 'One molecule. Many quiet jobs.',
    variants: [{ label: '30 ml', price: 2690 }, { label: '15 ml travel', price: 1590 }],
    key: [{ name: 'Niacinamide', note: 'Vitamin B3. Helps refine the look of uneven tone.' }, { name: 'Zinc PCA', note: 'Helps skin feel less oily.' }, { name: 'Peptides', note: 'Short amino acid chains for a smoother look.' }],
    inci: 'Aqua, Niacinamide, Pentylene Glycol, Zinc PCA, Acetyl Hexapeptide-8, Xanthan Gum, Allantoin, Phenoxyethanol',
    use: 'Smooth four drops over the face after cleansing. Layer moisturiser on top.', when: 'Morning or evening',
    feel: 'Silky, invisible finish', richness: 2, ph: '6.2', tone: '#CFCDCA', ink: '#262522', rating: 4.6, reviews: 298, pairs: ['gentle-hydrating-cleanser', 'overnight-renewal-cream', 'barrier-repair-moisturizer'], kind: 'dropper',
  },
  {
    slug: 'barrier-repair-moisturizer', name: 'Barrier Repair Moisturizer', short: 'Barrier cream', category: 'Moisturise',
    line: 'Lipids, in the order skin keeps them.',
    description: 'Ceramides, cholesterol and fatty acids: the same families of lipids found in the skin’s own outer layer, in a cushioned cream that comforts dry, tight skin.',
    story: 'Made from what skin is made of.',
    variants: [{ label: '50 ml', price: 2990 }, { label: '50 ml refill', price: 2490 }],
    key: [{ name: 'Ceramides', note: 'Lipids that occur naturally in the skin barrier.' }, { name: 'Cholesterol', note: 'Partners with ceramides in the outer layer.' }, { name: 'Squalane', note: 'A light oil that seals in softness.' }],
    inci: 'Aqua, Squalane, Glycerin, Ceramide NP, Ceramide AP, Cholesterol, Stearic Acid, Cetearyl Olivate, Phenoxyethanol',
    use: 'Warm a small amount between your fingers and press in as the last evening step, or before sunscreen.', when: 'Morning and evening',
    feel: 'Cushioned, satin finish', richness: 4, ph: '5.6', tone: '#E3D5C3', ink: '#262522', rating: 4.9, reviews: 421, pairs: ['gentle-hydrating-cleanser', 'niacinamide-repair-serum', 'overnight-renewal-cream'], kind: 'jar',
  },
  {
    slug: 'daily-sunscreen-spf-50', name: 'Daily Sunscreen SPF 50', short: 'SPF 50', category: 'Protect',
    line: 'The step that protects the others.',
    description: 'A broad-spectrum daily sunscreen with a sheer, skin-like finish. It wears well under make-up and is comfortable enough to reapply, which is the part that matters.',
    story: 'Daylight, on your terms.',
    variants: [{ label: '50 ml', price: 1990 }, { label: '100 ml', price: 3290 }],
    key: [{ name: 'Broad-spectrum filters', note: 'UVA and UVB protection, SPF 50.' }, { name: 'Vitamin E', note: 'Antioxidant support.' }, { name: 'Glycerin', note: 'Keeps the finish comfortable.' }],
    inci: 'Aqua, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Ethylhexyl Triazone, Zinc Oxide, Glycerin, Tocopherol, Silica',
    use: 'Apply two finger-lengths fifteen minutes before sun. Reapply every two hours outdoors, and after swimming.', when: 'Every morning',
    feel: 'Sheer, soft-matte', richness: 2, ph: '6.8', tone: '#E8D6B4', ink: '#3A2E18', rating: 4.7, reviews: 502, pairs: ['vitamin-c-brightening-serum', 'gentle-hydrating-cleanser', 'barrier-repair-moisturizer'], kind: 'tube',
  },
  {
    slug: 'overnight-renewal-cream', name: 'Overnight Renewal Cream', short: 'Overnight', category: 'Moisturise',
    line: 'Eight hours, well spent.',
    description: 'A dense, slow-melting night cream with peptides and ceramides. It sits close to the skin while you sleep, so you wake to a rested, supple look.',
    story: 'The laboratory works nights.',
    variants: [{ label: '50 ml', price: 3990 }, { label: '50 ml refill', price: 3290 }],
    key: [{ name: 'Peptides', note: 'Short amino acid chains for a smoother look.' }, { name: 'Ceramides', note: 'Barrier lipids that help limit water loss.' }, { name: 'Shea butter', note: 'Rich emollient comfort.' }],
    inci: 'Aqua, Butyrospermum Parkii Butter, Squalane, Palmitoyl Tripeptide-1, Ceramide NP, Glycerin, Cetyl Alcohol, Phenoxyethanol',
    use: 'As the last step at night, press a pearl-sized amount over face and neck.', when: 'Evening',
    feel: 'Dense, slow-melting', richness: 5, ph: '5.5', tone: '#8F8478', ink: '#F4F0E9', rating: 4.8, reviews: 267, pairs: ['niacinamide-repair-serum', 'barrier-repair-moisturizer', 'gentle-hydrating-cleanser'], kind: 'jar',
  },
]
export const categories: Category[] = ['Cleanse', 'Treat', 'Moisturise', 'Protect']
export const bySlug = (s?: string) => products.find((p) => p.slug === s)
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
export const money = (n: number) => inr.format(n)
