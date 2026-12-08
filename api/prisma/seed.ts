import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const librarianPassword = await bcrypt.hash('Librarian@123', 10);
  const patronPassword = await bcrypt.hash('Patron@123', 10);

  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.local' },
    update: {
      password: librarianPassword,
      role: Role.LIBRARIAN,
    },
    create: {
      email: 'librarian@library.local',
      password: librarianPassword,
      role: Role.LIBRARIAN,
    },
  });

  const patron = await prisma.user.upsert({
    where: { email: 'patron@library.local' },
    update: {
      password: patronPassword,
      role: Role.PATRON,
    },
    create: {
      email: 'patron@library.local',
      password: patronPassword,
      role: Role.PATRON,
    },
  });

  const sciFi = await prisma.genre.upsert({
    where: { name: 'Science Fiction' },
    update: { slug: 'science-fiction' },
    create: {
      name: 'Science Fiction',
      slug: 'science-fiction',
    },
  });

  const softwareEng = await prisma.genre.upsert({
    where: { name: 'Software Engineering' },
    update: { slug: 'software-engineering' },
    create: {
      name: 'Software Engineering',
      slug: 'software-engineering',
    },
  });

  await prisma.book.upsert({
    where: { isbn: '978-0134494166' },
    update: {},
    create: {
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      isbn: '978-0134494166',
      description: 'A Craftsman Guide to Software Structure and Design.',
      totalCopies: 5,
      availableCopies: 5,
      genreId: softwareEng.id,
    },
  });

  await prisma.book.upsert({
    where: { isbn: '978-0441172719' },
    update: {},
    create: {
      title: 'Dune',
      author: 'Frank Herbert',
      isbn: '978-0441172719',
      description: 'Epic science fiction set on the desert planet Arrakis.',
      totalCopies: 3,
      availableCopies: 3,
      genreId: sciFi.id,
    },
  });

  console.log('Seed completed:', {
    librarian: librarian.email,
    patron: patron.email,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });