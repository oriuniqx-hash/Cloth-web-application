import { Product } from './types';
export const heroImg = "https://images.unsplash.com/photo-1618886614638-80e3c103d31a?auto=format&fit=crop&q=80&w=1600";
const coatImg = "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800";
const knitImg = "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&q=80&w=800";

export const PRODUCTS: Product[] = [
  {
    id: 'kallan-trench',
    name: 'KÄLLAN Sartorial Suit (Coat-Pant)',
    description: 'An exquisite double-breasted suit meticulously tailored in our Stockholm studio. Features a structured jacket (coat) paired with slim-cut matching trousers (pant) for a commanding masculine silhouette.',
    price: 340,
    category: 'outerwear',
    image: coatImg,
    sizes: ['46', '48', '50', '52', '54'],
    details: [
      'Premium Super 120s virgin wool-blend fabric',
      'Structured double-breasted jacket (coat) with sharp peak lapels',
      'Tailored matching trousers (pant) with flat front and permanent front crease',
      'Fully lined with breathable cupro and finished with genuine horn buttons',
      'Equipped with internal chest pockets and adjustable waistband side tabs',
      'Tailored with structured shoulder panels'
    ],
    rating: 4.9,
    fabricCare: 'Dry clean only. Steam or press on low if necessary.',
    isNew: true
  },
  {
    id: 'kallan-merino-knit',
    name: 'Atelier Ribbed Wool Sweater',
    description: 'A substantial, heavy-gauge crew neck sweater spun from pure superfine merino wool. Crafted with a beautiful ribbed structure, relaxed chest, and modern masculine proportions.',
    price: 190,
    category: 'knits',
    image: knitImg,
    sizes: ['S', 'M', 'L', 'XL'],
    details: [
      '100% Superfine Merino Wool, heavy-gauge premium knit',
      'Responsibly sourced, cruelty-free Wool Standard certified',
      'Substantial weight with an exceptionally soft, pill-resistant hand feel',
      'Classic crew neck with structured double-layer ribbing',
      'Hand-finished linked sleeve and hem seams'
    ],
    rating: 4.8,
    fabricCare: 'Hand wash cold in neutral wool detergent. Reshape and dry flat.'
  },
  {
    id: 'kallan-linen-shirt',
    name: 'Sartorial Linen Shirt',
    description: 'An unstructured classic shirt crafted from structured organic linen-cotton blend. Cut with a relaxed tailored fit, smart dropped shoulders, and a refined modern band collar.',
    price: 145,
    category: 'shirts',
    image: 'https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&q=80&w=800',
    sizes: ['S', 'M', 'L', 'XL'],
    details: [
      '55% Organic Linen, 45% Organic Cotton',
      'Breathable, open-weave structure that softens beautifully over time',
      'Clean band collar design with button-through placket',
      'Real mother-of-pearl buttons',
      'Sartorial double-pleat back yoke for clean movement'
    ],
    rating: 4.7,
    fabricCare: 'Machine wash warm on gentle cycle. Hang dry. Iron while slightly damp.'
  },
  {
    id: 'kallan-pleated-trouser',
    name: 'Sartorial Pleated Trouser',
    description: 'Tailored trousers meticulously cut from a crisp wool-blend suiting fabric. Features classic double pleats, sharp pressed creases, and a masculine straight-leg drape.',
    price: 220,
    category: 'trousers',
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=800',
    sizes: ['46', '48', '50', '52', '54'],
    details: [
      '65% Wool, 30% Recycled Polyester, 5% Elastane',
      'Mid-rise waist with internal grip-band to keep shirts tucked',
      'Deep double pleats with permanent front crease',
      'Adjustable buckle side tabs for a customized waist fit',
      'Concealed hook-and-bar closure'
    ],
    rating: 4.9,
    fabricCare: 'Dry clean only. Cool iron if needed.',
    isNew: true
  },
  {
    id: 'kallan-leather-tote',
    name: 'Calfskin Porter Tote',
    description: 'A handsome, architectural briefcase tote bag meticulously crafted from full-grain vegetable tanned Italian calfskin. Features raw, hand-painted matte edge finishes.',
    price: 280,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=800',
    sizes: ['One Size'],
    details: [
      '100% Premium Vegetable-Tanned Italian Calf Leather',
      'Unlined interior showcasing the natural suede reverse',
      'Hand-finished edge dye and double-stitched support panels',
      'Interior zip-fastening calfskin organizer pouch',
      'Comes with 100% organic cotton dust bag',
      'Measures 40cm x 34cm x 12cm'
    ],
    rating: 4.6,
    fabricCare: 'Store in dust bag. Treat periodically with leather conditioner. Avoid heavy rain.'
  },
  {
    id: 'kallan-mock-tee',
    name: 'Atelier Mockneck Knit',
    description: 'A premium, thick knit mockneck sweater in an archival tone, tailored with structured masculine proportions. Features a clean mock-neck collar and tight stitch density.',
    price: 65,
    category: 'shirts',
    image: 'https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&q=80&w=800',
    sizes: ['S', 'M', 'L', 'XL'],
    details: [
      'Premium wool and cotton blend mockneck knit',
      'Thick, structured weave that maintains an elegant drape',
      'Reinforced mock-neck ribbed collar for sophisticated styling',
      'Garment washed for ultimate softness',
      'Double-needle hem and cuff finish'
    ],
    rating: 4.8,
    fabricCare: 'Dry clean recommended, or hand wash cold.'
  },
  {
    id: 'kallan-wool-coat',
    name: 'Atelier Cashmere Overcoat',
    description: 'A streamlined, tailored overcoat crafted from heavy felted wool-cashmere fabric. Designed with structured shoulders, concealed front placket, and minimal slash pockets.',
    price: 395,
    category: 'outerwear',
    image: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&q=80&w=800',
    sizes: ['46', '48', '50', '52', '54'],
    details: [
      '80% Virgin Wool, 20% Mongolian Cashmere',
      'Dense felted weave for windproofing and cold resistance',
      'Concealed horn-button front closure',
      'Smooth, fully lined interior in cupro jacquard',
      'Inside vertical zip pocket for smart storage'
    ],
    rating: 4.9,
    fabricCare: 'Dry clean only.'
  },
  {
    id: 'kallan-cashmere-scarf',
    name: 'Atelier Cashmere Scarf',
    description: 'An incredibly soft, warm scarf woven from pure Grade-A cashmere. Finished with clean, hand-frayed eyelash fringes at both ends.',
    price: 110,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1520635360276-79f3dbd809f6?auto=format&fit=crop&q=80&w=800',
    sizes: ['One Size'],
    details: [
      '100% Grade-A Pure Cashmere',
      'Superior thermal insulation, breathable in transitional seasons',
      'Hand-finished fine eyelash fringe detailing',
      'Generous width allowing multiple draping variations (190cm x 75cm)',
      'Woven in our partner family-owned atelier'
    ],
    rating: 4.7,
    fabricCare: 'Dry clean, or hand wash very gently in lukewarm water. Lay flat on towel to dry.'
  }
];

export const MOCK_ORDERS = [
  {
    id: 'ORD-2026-9812',
    date: '2026-06-12',
    items: [
      {
        product: PRODUCTS[1], // Merino Ribbed Knit
        quantity: 1,
        selectedSize: 'M'
      }
    ],
    subtotal: 190,
    shipping: 0,
    tax: 15.2,
    total: 205.2,
    status: 'Delivered' as const,
    shippingAddress: {
      street: '128 Vasagatan',
      city: 'Stockholm',
      state: 'SE',
      postalCode: '111 20',
      country: 'Sweden'
    },
    paymentMethod: {
      type: 'Visa',
      last4: '4242'
    }
  }
];
