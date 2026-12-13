import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Admin123!', 12);
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { name: 'cue Admin', passwordHash, role: Role.ADMIN },
    create: { name: 'cue Admin', email: 'admin@example.com', passwordHash, role: Role.ADMIN },
  });

  const now = Date.now();
  const events = [
    {
      eventCode: 'GTHR-MUSIC-001',
      name: 'Afterglow Sessions',
      venue: 'The Courtyard, Mumbai',
      category: 'Music',
      description: 'An open-air evening of live electronic sets, warm architectural lighting, and vinyl-only warmups under the evening sky.',
      days: 2,
      hour: 19,
      ticketPrice: 49900,
      seatsAvailable: 140,
    },
    {
      eventCode: 'GTHR-FOOD-001',
      name: 'A Table in Spring',
      venue: 'The Bombay Canteen, Mumbai',
      category: 'Food',
      description: 'A single-seating long-table tasting menu celebrating seasonal coastal produce, regional fermentation, and natural wine pairings.',
      days: 4,
      hour: 20,
      ticketPrice: 149900,
      seatsAvailable: 12,
    },
    {
      eventCode: 'GTHR-TECH-001',
      name: 'The Future Assembly',
      venue: 'The Leela Palace, Bengaluru',
      category: 'Technology',
      description: 'A focused full-day forum of systems engineers, product designers, and founders examining applied AI and resilient infrastructure.',
      days: 6,
      hour: 10,
      ticketPrice: 249900,
      seatsAvailable: 90,
    },
    {
      eventCode: 'GTHR-THEATRE-001',
      name: 'The Long Way Home',
      venue: 'Prithvi Theatre, Mumbai',
      category: 'Theatre',
      description: 'An intimate one-act play about distance, memory, and the quiet conversations that bring a family back to the same table.',
      days: 9,
      hour: 18,
      ticketPrice: 79900,
      seatsAvailable: 48,
    },
    {
      eventCode: 'GTHR-ART-001',
      name: 'Material / Memory',
      venue: 'Kiran Nadar Museum of Art, New Delhi',
      category: 'Art',
      description: 'A curated exhibition of contemporary sculptors and textile artists working with reclaimed stone, brass, and hand-dyed indigo.',
      days: 12,
      hour: 11,
      ticketPrice: 0,
      seatsAvailable: 120,
    },
    {
      eventCode: 'GTHR-SPORTS-001',
      name: 'Marine Drive Sunrise Half Marathon',
      venue: 'Marine Drive, Mumbai',
      category: 'Sports',
      description: 'Run the coastal promenade at dawn with chip timing, paced groups, hydration stations, and a harbour-front recovery breakfast.',
      days: 15,
      hour: 6,
      ticketPrice: 99900,
      seatsAvailable: 320,
    },
    {
      eventCode: 'GTHR-MUSIC-002',
      name: 'Quartet by Candlelight',
      venue: 'Royal Opera House, Mumbai',
      category: 'Music',
      description: 'A chamber quartet performing reimagined film scores and minimalist compositions in Mumbai’s restored 1916 opera house.',
      days: 18,
      hour: 19,
      ticketPrice: 129900,
      seatsAvailable: 14,
    },
    {
      eventCode: 'GTHR-TECH-002',
      name: 'Design Systems & Craft Workshop',
      venue: 'Indiranagar Social Studio, Bengaluru',
      category: 'Technology',
      description: 'Hands-on afternoon workshop covering design tokens, accessible component primitives, and front-end performance budgets.',
      days: 22,
      hour: 14,
      ticketPrice: 69900,
      seatsAvailable: 35,
    },
    {
      eventCode: 'GTHR-FOOD-002',
      name: 'Single-Origin Coffee & Pastry Lab',
      venue: 'Subko Cacao Mill, Mumbai',
      category: 'Food',
      description: 'Guided cupping of three seasonal estate roasts paired with small-batch laminated pastries from the mill bakery.',
      days: 25,
      hour: 10,
      ticketPrice: 49900,
      seatsAvailable: 20,
    },
    {
      eventCode: 'GTHR-THEATRE-002',
      name: 'Glasshouse Monologues',
      venue: 'Ranga Shankara, Bengaluru',
      category: 'Theatre',
      description: 'Five contemporary playwrights present new short-form monologues staged in the round with live acoustic accompaniment.',
      days: 29,
      hour: 19,
      ticketPrice: 59900,
      seatsAvailable: 75,
    },
    {
      eventCode: 'GTHR-ART-002',
      name: 'Architectural Photography Walk',
      venue: 'Ballard Estate, Mumbai',
      category: 'Art',
      description: 'A guided morning walk through Art Deco and Indo-Saracenic facades with composition critiques led by an editorial photographer.',
      days: 33,
      hour: 8,
      ticketPrice: 29900,
      seatsAvailable: 18,
    },
    {
      eventCode: 'GTHR-SPORTS-002',
      name: 'Twilight Padel Social Open',
      venue: 'Bandra Sports Club, Mumbai',
      category: 'Sports',
      description: 'Mixed-level round-robin padel tournament under floodlights, complete with court-side refreshments and finals.',
      days: 38,
      hour: 17,
      ticketPrice: 89900,
      seatsAvailable: 24,
    },
    {
      eventCode: 'GTHR-MUSIC-003',
      name: 'Indie Airwaves: Live at the Mill',
      venue: 'AntiSocial, Mumbai',
      category: 'Music',
      description: 'A late-night showcase of India’s sharpest independent bands, with a rotating lineup and an open dance floor.',
      days: 42,
      hour: 20,
      ticketPrice: 59900,
      seatsAvailable: 180,
    },
    {
      eventCode: 'GTHR-THEATRE-003',
      name: 'The City Is a Stage',
      venue: 'Ranga Shankara, Bengaluru',
      category: 'Theatre',
      description: 'A kinetic ensemble performance about city life, told through movement, live percussion, and five intersecting stories.',
      days: 46,
      hour: 19,
      ticketPrice: 49900,
      seatsAvailable: 68,
    },
    {
      eventCode: 'GTHR-TECH-003',
      name: 'Product Builders Assembly',
      venue: 'India Habitat Centre, New Delhi',
      category: 'Technology',
      description: 'A one-day gathering for product leaders, makers, and designers building the next generation of Indian consumer technology.',
      days: 50,
      hour: 9,
      ticketPrice: 179900,
      seatsAvailable: 210,
    },
    {
      eventCode: 'GTHR-SPORTS-003',
      name: 'Sabarmati Night Ride',
      venue: 'Riverfront Sports Park, Ahmedabad',
      category: 'Sports',
      description: 'A guided 25km city ride along the Sabarmati with support crews, timed waves, and a finish-line food market.',
      days: 54,
      hour: 18,
      ticketPrice: 39900,
      seatsAvailable: 260,
    },
    {
      eventCode: 'GTHR-ART-003',
      name: 'New Material / New City',
      venue: 'Kochi-Muziris Gallery, Pune',
      category: 'Art',
      description: 'A contemporary group exhibition exploring memory, migration, and the future of Indian cities through new media and sculpture.',
      days: 59,
      hour: 12,
      ticketPrice: 29900,
      seatsAvailable: 95,
    },
    {
      eventCode: 'GTHR-FOOD-003',
      name: 'Deccan Table: Hyderabad Edition',
      venue: 'Taj Falaknuma Palace, Hyderabad',
      category: 'Food',
      description: 'A chef-led tasting journey through Deccan kitchens, regional grains, and contemporary takes on Hyderabad’s iconic flavours.',
      days: 63,
      hour: 19,
      ticketPrice: 129900,
      seatsAvailable: 36,
    },
  ];

  for (const event of events) {
    const { days, hour, ...data } = event;
    const targetDate = new Date(now + days * 86_400_000);
    targetDate.setHours(hour, 30, 0, 0);

    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: { ...data, eventDatetime: targetDate },
      create: { ...data, eventDatetime: targetDate },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
