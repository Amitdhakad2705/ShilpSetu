import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import User from '../src/models/User.js';
import ArtisanProfile from '../src/models/ArtisanProfile.js';
import Product from '../src/models/Product.js';
import Category from '../src/models/Category.js';
import Enquiry from '../src/models/Enquiry.js';

const sampleCategories = [
  {
    name: 'Blue Pottery',
    slug: 'blue-pottery',
    description: 'Traditional Persian-Rajasthani quartz clay craft featuring cobalt blue oxide motifs.',
    image: '/images/crafts/photo-1651388318722-adde69b08475.avif',
    originState: 'Rajasthan',
    giTagProtected: true,
  },
  {
    name: 'Madhubani Painting',
    slug: 'madhubani-painting',
    description: 'Ancient Mithila folk art rendered with natural pigments, twigs, and finger brushes.',
    image: '/images/crafts/photo-1692481642832-1952101f74ab.avif',
    originState: 'Bihar',
    giTagProtected: true,
  },
  {
    name: 'Handwoven Textiles',
    slug: 'handwoven-textiles',
    description: 'Heritage handloom silks and fine cottons woven on traditional pit looms.',
    image: '/images/crafts/photo-1621165265045-043bd106c693.avif',
    originState: 'Tamil Nadu & Uttar Pradesh',
    giTagProtected: true,
  },
  {
    name: 'Wooden Handicrafts',
    slug: 'wooden-handicrafts',
    description: 'Hand-carved sheesham and teakwood artifacts with brass wire inlay (Tarkashi).',
    image: '/images/crafts/premium_photo-1679811677744-c48e8d887fa5.avif',
    originState: 'Uttar Pradesh',
    giTagProtected: false,
  },
  {
    name: 'Brass Art',
    slug: 'brass-art',
    description: 'Lost-wax casting and hand-beaten brass bells, lamps, and sacred figurines.',
    image: '/images/crafts/photo-1699550887507-33dafaaa26ba.avif',
    originState: 'Madhya Pradesh & Moradabad',
    giTagProtected: true,
  },
  {
    name: 'Handmade Jewellery',
    slug: 'handmade-jewellery',
    description: 'Tribal silver filigree, terracotta beads, and semi-precious stone adornments.',
    image: '/images/crafts/photo-1673283547641-16ddb83eb787.avif',
    originState: 'Odisha & Rajasthan',
    giTagProtected: false,
  },
  {
    name: 'Terracotta Pottery',
    slug: 'terracotta-pottery',
    description: 'Organic clay vessels and figurines shaped on potter’s wheels and kiln-baked.',
    image: '/images/crafts/photo-1568319355288-10cc7f7fdf30.avif',
    originState: 'West Bengal & Madhya Pradesh',
    giTagProtected: true,
  },
];

const seedSampleData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shilpsetu';
    await mongoose.connect(mongoUri);
    console.log('[Seed Sample] Connected to MongoDB.');

    // 1. Seed Categories
    console.log('[Seed Sample] Seeding categories...');
    for (const cat of sampleCategories) {
      await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
    }

    // 2. Seed Sample Artisans
    console.log('[Seed Sample] Seeding sample artisans...');
    const defaultPasswordHash = await User.hashPassword('Artisan@12345');

    // Artisan 1: Ramprasad Kumawat (Jaipur, Rajasthan)
    let artisanUser1 = await User.findOne({ email: 'ramprasad.artisan@shilpsetu.in' });
    if (!artisanUser1) {
      artisanUser1 = await User.create({
        name: 'Ramprasad Kumawat',
        email: 'ramprasad.artisan@shilpsetu.in',
        passwordHash: defaultPasswordHash,
        role: 'artisan',
        phone: '+91 9414012345',
        accountStatus: 'active',
        avatar: '/images/crafts/photo-1568319355288-10cc7f7fdf30.avif',
      });
    }

    await ArtisanProfile.findOneAndUpdate(
      { userId: artisanUser1._id },
      {
        userId: artisanUser1._id,
        displayName: 'Kumawat Blue Art Studio',
        bio: 'Third-generation master artisan continuing Jaipur’s authentic blue pottery and terracotta heritage with natural Egyptian paste, quartz powder, and zinc oxide motifs.',
        craftTypes: ['Blue Pottery', 'Terracotta Pottery'],
        location: { city: 'Jaipur', state: 'Rajasthan', pincode: '302002' },
        experienceYears: 24,
        verificationStatus: 'approved',
        whatsappNumber: '+919414012345',
        awards: ['State Master Craftsman Award 2018', 'National Merit Certificate 2021'],
      },
      { upsert: true }
    );

    // Artisan 2: Sunita Devi (Madhubani, Bihar)
    let artisanUser2 = await User.findOne({ email: 'sunita.devi@shilpsetu.in' });
    if (!artisanUser2) {
      artisanUser2 = await User.create({
        name: 'Sunita Devi',
        email: 'sunita.devi@shilpsetu.in',
        passwordHash: defaultPasswordHash,
        role: 'artisan',
        phone: '+91 9835067890',
        accountStatus: 'active',
      });
    }

    await ArtisanProfile.findOneAndUpdate(
      { userId: artisanUser2._id },
      {
        userId: artisanUser2._id,
        displayName: 'Mithila Kala Kendra',
        bio: 'Folk artist preserving the Kachni and Bharni styles of Madhubani painting, created using bamboo nibs, natural soot, turmeric, and indigo on handmade rice paper.',
        craftTypes: ['Madhubani Painting'],
        location: { city: 'Madhubani', state: 'Bihar', pincode: '847211' },
        experienceYears: 18,
        verificationStatus: 'approved',
        whatsappNumber: '+919835067890',
        awards: ['Shilp Guru Nominee 2023'],
      },
      { upsert: true }
    );

    // Artisan 3: Devendra Sharma (Saharanpur, UP)
    let artisanUser3 = await User.findOne({ email: 'devendra.woodcraft@shilpsetu.in' });
    if (!artisanUser3) {
      artisanUser3 = await User.create({
        name: 'Devendra Sharma',
        email: 'devendra.woodcraft@shilpsetu.in',
        passwordHash: defaultPasswordHash,
        role: 'artisan',
        phone: '+91 9719045678',
        accountStatus: 'active',
      });
    }

    await ArtisanProfile.findOneAndUpdate(
      { userId: artisanUser3._id },
      {
        userId: artisanUser3._id,
        displayName: 'Saharanpur Heritage Woodcrafts',
        bio: 'Carving sustainably sourced seasoned Sheesham and teakwood with brass wire inlay patterns passed down through generations in the historic craft belt of Saharanpur.',
        craftTypes: ['Wooden Handicrafts', 'Brass Art'],
        location: { city: 'Saharanpur', state: 'Uttar Pradesh', pincode: '247001' },
        experienceYears: 15,
        verificationStatus: 'approved',
        whatsappNumber: '+919719045678',
      },
      { upsert: true }
    );

    // Artisan 4: Haji Abdul Rahim Ansari (Varanasi, Uttar Pradesh)
    let artisanUser4 = await User.findOne({ email: 'ansari.handloom@shilpsetu.in' });
    if (!artisanUser4) {
      artisanUser4 = await User.create({
        name: 'Haji Abdul Rahim Ansari',
        email: 'ansari.handloom@shilpsetu.in',
        passwordHash: defaultPasswordHash,
        role: 'artisan',
        phone: '+91 9415234567',
        accountStatus: 'active',
        avatar: '/images/crafts/premium_photo-1780945906632-1311195451b0.avif',
      });
    }

    await ArtisanProfile.findOneAndUpdate(
      { userId: artisanUser4._id },
      {
        userId: artisanUser4._id,
        displayName: 'Kashi Zari Handloom Gharana',
        bio: 'Master weavers from Varanasi crafting heirloom Banarasi Katan mulberry silk dupattas and kadwa zari brocades on traditional pit looms.',
        craftTypes: ['Handwoven Textiles'],
        location: { city: 'Varanasi', state: 'Uttar Pradesh', pincode: '221001' },
        experienceYears: 28,
        verificationStatus: 'approved',
        whatsappNumber: '+919415234567',
        awards: ['GI Certified Banaras Brocade Weaver'],
      },
      { upsert: true }
    );

    // Artisan 5: Bidulata Mohanty (Cuttack, Odisha)
    let artisanUser5 = await User.findOne({ email: 'bidulata.tarakasi@shilpsetu.in' });
    if (!artisanUser5) {
      artisanUser5 = await User.create({
        name: 'Bidulata Mohanty',
        email: 'bidulata.tarakasi@shilpsetu.in',
        passwordHash: defaultPasswordHash,
        role: 'artisan',
        phone: '+91 9437056789',
        accountStatus: 'active',
        avatar: '/images/crafts/photo-1673283547641-16ddb83eb787.avif',
      });
    }

    await ArtisanProfile.findOneAndUpdate(
      { userId: artisanUser5._id },
      {
        userId: artisanUser5._id,
        displayName: 'Cuttack Tarakasi Silversmiths',
        bio: 'Fine-drawn sterling silver wire filigree (Tarakasi) workshop from coastal Odisha creating intricate lacework chokers, earrings, and bridal ornaments.',
        craftTypes: ['Handmade Jewellery'],
        location: { city: 'Cuttack', state: 'Odisha', pincode: '753002' },
        experienceYears: 19,
        verificationStatus: 'approved',
        whatsappNumber: '+919437056789',
        awards: ['Odisha State Handicraft Award 2020'],
      },
      { upsert: true }
    );

    // 3. Seed Sample Products
    console.log('[Seed Sample] Seeding products...');
    const productsData = [
      {
        artisanId: artisanUser1._id,
        title: 'Jaipur Hand-Painted Cobalt Blue Pottery Plate',
        description: 'Authentic 10-inch decorative ceramic plate handmade from quartz stone paste, glass powder, and natural gum. Fired at low temperatures and adorned with classical Mughal floral arabesque motifs.',
        category: 'Blue Pottery',
        price: 1850,
        images: [{ url: '/images/crafts/photo-1651388318722-adde69b08475.avif', altText: 'Blue pottery decorative plate', isPrimary: true }],
        materials: ['Quartz Powder', 'Cobalt Oxide', 'Glass Powder', 'Fullers Earth'],
        region: 'Jaipur, Rajasthan',
        customisable: true,
        availability: 'in_stock',
        leadTimeDays: 5,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser1._id,
        title: 'Royal Turquoise Blue Pottery Storage Jar with Lid',
        description: 'Handcrafted traditional container ideal for dry fruits or mantelpiece decor. Finished with a natural lead-free glass glaze that imparts an enduring jewel-like gloss.',
        category: 'Blue Pottery',
        price: 2450,
        images: [{ url: '/images/crafts/photo-1764218057040-5427eb0f1f5a.avif', altText: 'Blue pottery jar with lid', isPrimary: true }],
        materials: ['Quartz Clay', 'Natural Glaze', 'Copper Oxide'],
        region: 'Jaipur, Rajasthan',
        customisable: false,
        availability: 'in_stock',
        leadTimeDays: 7,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser1._id,
        title: 'Rustic Terracotta Clay Water Vessel & Cups',
        description: 'Naturally cooling unglazed terracotta pitcher handcrafted on traditional foot-turned pottery wheels from fertile alluvial riverbed clay, cured through wood-fire kilns.',
        category: 'Terracotta Pottery',
        price: 950,
        images: [{ url: '/images/crafts/photo-1568319355288-10cc7f7fdf30.avif', altText: 'Terracotta water vessel', isPrimary: true }],
        materials: ['Organic Riverbed Clay', 'Natural Red Ochre'],
        region: 'Alwar, Rajasthan',
        customisable: true,
        availability: 'in_stock',
        leadTimeDays: 4,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser1._id,
        title: 'Traditional Terracotta Handi & Teapot Ensemble',
        description: 'Charming clay teapot set designed for serving authentic masala chai, retaining earthy aroma and gentle warmth. Microwave and stove-safe on low flame.',
        category: 'Terracotta Pottery',
        price: 1200,
        images: [{ url: '/images/crafts/premium_photo-1677534712375-21ec7a460a71.avif', altText: 'Clay kettle and teacups', isPrimary: true }],
        materials: ['Terracotta Clay'],
        region: 'Jaipur, Rajasthan',
        customisable: false,
        availability: 'in_stock',
        leadTimeDays: 3,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser2._id,
        title: 'Tree of Life Sacred Madhubani Canvas Painting',
        description: 'Meticulous Mithila folk masterpiece depicting the cosmic Tree of Life surrounded by birds and celestial bodies in auspicious red and ochre mineral hues.',
        category: 'Madhubani Painting',
        price: 4200,
        images: [{ url: '/images/crafts/photo-1692481642832-1952101f74ab.avif', altText: 'Madhubani canvas tree of life', isPrimary: true }],
        materials: ['Handmade Rice Paper', 'Natural Mineral Pigments', 'Bamboo Pen'],
        region: 'Madhubani, Bihar',
        customisable: true,
        availability: 'made_to_order',
        leadTimeDays: 14,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser2._id,
        title: 'Fish of Prosperity Mithila Folk Wall Scroll',
        description: 'Intricate fine-line Kachni painting featuring traditional twin fish motifs symbolizing fertility, good fortune, and harmony, enclosed within lotus vine borders.',
        category: 'Madhubani Painting',
        price: 3100,
        images: [{ url: '/images/crafts/photo-1766585705105-803ea65bce82.avif', altText: 'Fish folk art painting', isPrimary: true }],
        materials: ['Khadi Silk Fabric', 'Plant Extracts', 'Natural Gum'],
        region: 'Madhubani, Bihar',
        customisable: true,
        availability: 'in_stock',
        leadTimeDays: 10,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser3._id,
        title: 'Carved Sheesham Wood Spice Box with Brass Inlay',
        description: 'Twelve-compartment round heirloom masala dabba handcrafted from solid seasoned Indian Rosewood with Tarkashi floral brass inlay and tempered glass lid.',
        category: 'Wooden Handicrafts',
        price: 2150,
        images: [{ url: '/images/crafts/premium_photo-1679811677744-c48e8d887fa5.avif', altText: 'Sheesham spice box', isPrimary: true }],
        materials: ['Seasoned Sheesham Wood', 'Brass Wire', 'Natural Beeswax Polish'],
        region: 'Saharanpur, Uttar Pradesh',
        customisable: false,
        availability: 'in_stock',
        leadTimeDays: 5,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser3._id,
        title: 'Hand-Carved Wooden Jharokha Wall Mirror Frame',
        description: 'Majestic Rajasthani palace archway reproduction sculpted from reclaimed teakwood, featuring delicate jali latticework and antique distressed walnut finish.',
        category: 'Wooden Handicrafts',
        price: 3800,
        images: [{ url: '/images/crafts/photo-1708791577014-3dafd96c23ca.avif', altText: 'Carved wooden mirror frame', isPrimary: true }],
        materials: ['Reclaimed Teakwood', 'Brass Hinges'],
        region: 'Saharanpur, Uttar Pradesh',
        customisable: true,
        availability: 'made_to_order',
        leadTimeDays: 12,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser3._id,
        title: 'Hand-Cast Dhokra Brass Temple Bell with Nandi Motif',
        description: 'Pure bell-metal devotional bell handcrafted through ancient 4,000-year-old lost-wax casting, producing a resonant acoustic sustain and antique patina.',
        category: 'Brass Art',
        price: 1950,
        images: [{ url: '/images/crafts/premium_photo-1679811673502-8b9ddd33fd93.avif', altText: 'Hand cast brass bell', isPrimary: true }],
        materials: ['Panchdhatu Brass', 'Bronze Alloy'],
        region: 'Bastar, Chhattisgarh',
        customisable: false,
        availability: 'in_stock',
        leadTimeDays: 6,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser3._id,
        title: 'Artisan Brass Peacock Oil Lamp (Kuthu Vilakku)',
        description: 'Multi-tiered sacred ceremonial brass lamp with handcrafted dancing peacock finial and circular oil reservoir channels, hand-turned and polished.',
        category: 'Brass Art',
        price: 3200,
        images: [{ url: '/images/crafts/photo-1699550887507-33dafaaa26ba.avif', altText: 'Brass peacock lamp', isPrimary: true }],
        materials: ['Virgin Brass'],
        region: 'Nachiarcoil, Tamil Nadu',
        customisable: false,
        availability: 'in_stock',
        leadTimeDays: 7,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser4._id,
        title: 'Pure Mulberry Silk Handwoven Banarasi Dupatta',
        description: 'Breathtaking handloom silk stole woven with authentic silver and gold zari kadwa motifs across three weeks by traditional Varanasi master weavers.',
        category: 'Handwoven Textiles',
        price: 5400,
        images: [{ url: '/images/crafts/premium_photo-1780945906632-1311195451b0.avif', altText: 'Banarasi silk dupatta', isPrimary: true }],
        materials: ['Katan Mulberry Silk', 'Tested Metallic Zari'],
        region: 'Varanasi, Uttar Pradesh',
        customisable: true,
        availability: 'in_stock',
        leadTimeDays: 8,
        moderationStatus: 'approved',
      },
      {
        artisanId: artisanUser5._id,
        title: 'Tribal Silver Filigree Choker & Earring Ensemble',
        description: 'Hypnotic Tarakasi fine-drawn silver wire jewelry set handcrafted with delicate lace patterns and tiny floral granules inspired by coastal Odisha traditions.',
        category: 'Handmade Jewellery',
        price: 2900,
        images: [{ url: '/images/crafts/photo-1673283547641-16ddb83eb787.avif', altText: 'Handcrafted silver filigree jewellery', isPrimary: true }],
        materials: ['925 Sterling Silver Wire', 'Semi-precious Beads'],
        region: 'Cuttack, Odisha',
        customisable: true,
        availability: 'in_stock',
        leadTimeDays: 7,
        moderationStatus: 'approved',
      },
    ];

    for (const prod of productsData) {
      await Product.findOneAndUpdate(
        { title: prod.title },
        prod,
        { upsert: true, new: true }
      );
    }

    // 4. Seed Sample Customer
    console.log('[Seed Sample] Seeding sample customer...');
    let customerUser = await User.findOne({ email: 'ananya.verma@gmail.com' });
    if (!customerUser) {
      customerUser = await User.create({
        name: 'Ananya Verma',
        email: 'ananya.verma@gmail.com',
        passwordHash: defaultPasswordHash,
        role: 'customer',
        phone: '+91 9988776655',
        accountStatus: 'active',
      });
    }

    // 5. Seed Sample Enquiry
    const firstProduct = await Product.findOne({ title: 'Jaipur Hand-Painted Cobalt Blue Pottery Plate' });
    if (firstProduct) {
      await Enquiry.findOneAndUpdate(
        { customerId: customerUser._id, productId: firstProduct._id },
        {
          customerId: customerUser._id,
          artisanId: firstProduct.artisanId,
          productId: firstProduct._id,
          type: 'product_enquiry',
          message: 'Namaste Ramprasad Ji, I am looking to order 6 plates for a family wedding dinner. Can these be customized with monogram initials on the rear?',
          quantity: 6,
          budget: 12000,
          contactPreference: 'whatsapp',
          customerPhone: '+91 9988776655',
          status: 'in_discussion',
          artisanNotes: 'Customer contacted on WhatsApp; shared sample monogram calligraphy designs.',
          statusHistory: [
            { status: 'new', updatedAt: new Date(Date.now() - 86400000), comment: 'Enquiry received' },
            { status: 'in_discussion', updatedAt: new Date(), comment: 'Discussing monogram specifications' },
          ],
        },
        { upsert: true }
      );
    }

    console.log('[Seed Sample] Sample data successfully seeded into MongoDB!');
    console.log('Sample Accounts:');
    console.log('  Customer: ananya.verma@gmail.com / Artisan@12345');
    console.log('  Artisan 1 (Pottery): ramprasad.artisan@shilpsetu.in / Artisan@12345');
    console.log('  Artisan 2 (Painting): sunita.devi@shilpsetu.in / Artisan@12345');
    console.log('  Artisan 3 (Woodcraft): devendra.woodcraft@shilpsetu.in / Artisan@12345');
    console.log('  Artisan 4 (Handloom):  ansari.handloom@shilpsetu.in / Artisan@12345');
    console.log('  Artisan 5 (Jewellery): bidulata.tarakasi@shilpsetu.in / Artisan@12345');

    await mongoose.disconnect();
    console.log('[Seed Sample] Disconnected from MongoDB. Seed complete.');
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Sample Error] ${error.message}`);
    process.exit(1);
  }
};

seedSampleData();
