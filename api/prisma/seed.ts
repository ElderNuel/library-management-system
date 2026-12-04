import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const genreNames = ['Fantasy', 'Science Fiction', 'Mystery', 'Biography'];

  const genres = await Promise.all(
    genreNames.map((name) =>
      prisma.genre.upsert({
        where: { name },
        update: {},
        create: {
          name,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
        },
      }),
    ),
  );

  const sampleBooks = [
    // Fantasy (4)
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy' },
    { title: 'The Name of the Wind', author: 'Patrick Rothfuss', genre: 'Fantasy' },
    { title: 'Mistborn: The Final Empire', author: 'Brandon Sanderson', genre: 'Fantasy' },
    { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', genre: 'Fantasy' },

    // Science Fiction (4)
    { title: 'Dune', author: 'Frank Herbert', genre: 'Science Fiction' },
    { title: 'Neuromancer', author: 'William Gibson', genre: 'Science Fiction' },
    { title: 'Foundation', author: 'Isaac Asimov', genre: 'Science Fiction' },
    { title: 'Snow Crash', author: 'Neal Stephenson', genre: 'Science Fiction' },

    // Mystery (4)
    { title: 'The Big Sleep', author: 'Raymond Chandler', genre: 'Mystery' },
    { title: 'And Then There Were None', author: 'Agatha Christie', genre: 'Mystery' },
    { title: 'The Maltese Falcon', author: 'Dashiell Hammett', genre: 'Mystery' },
    { title: 'Gone Girl', author: 'Gillian Flynn', genre: 'Mystery' },

    // Biography (4)
    { title: 'Educated', author: 'Tara Westover', genre: 'Biography' },
    { title: 'Steve Jobs', author: 'Walter Isaacson', genre: 'Biography' },
    { title: 'Long Walk to Freedom', author: 'Nelson Mandela', genre: 'Biography' },
    { title: 'Becoming', author: 'Michelle Obama', genre: 'Biography' },
  ];

  const usedIsbns = new Set<string>();
  const generateUniqueIsbn = (): string => {
    let isbn: string;
    do {
      isbn = `978${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    } while (usedIsbns.has(isbn));
    usedIsbns.add(isbn);
    return isbn;
  };

  for (const book of sampleBooks) {
    const genre = genres.find((g) => g.name === book.genre);
    if (!genre) continue;

    await prisma.book.create({
      data: {
        title: book.title,
        author: book.author,
        isbn: generateUniqueIsbn(),
        description: `${book.title} by ${book.author}.`,
        totalCopies: 3,
        availableCopies: 3,
        genreId: genre.id,
      },
    });
  }

  console.log('Seed completed: 4 genres and 16 books inserted.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });