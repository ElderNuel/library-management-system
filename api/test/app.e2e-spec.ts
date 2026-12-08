import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

const expectStatus = (...codes: number[]) => (res: request.Response) => {
  if (!codes.includes(res.status)) {
    throw new Error(`Expected status in [${codes.join(', ')}], got ${res.status}`);
  }
};

describe('Library Management API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let librarianToken: string;
  let patronToken: string;

  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  const librarianEmail = `e2e_librarian_${suffix}@library.local`;
  const patronEmail = `e2e_patron_${suffix}@library.local`;
  const librarianPassword = 'Librarian@123';
  const patronPassword = 'Patron@123';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);

    const hashedLibPass = await bcrypt.hash(librarianPassword, 10);
    await prisma.user.upsert({
      where: { email: librarianEmail },
      update: { password: hashedLibPass, role: Role.LIBRARIAN },
      create: {
        email: librarianEmail,
        password: hashedLibPass,
        role: Role.LIBRARIAN,
      },
    });

    const libRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: librarianEmail, password: librarianPassword })
      .expect(expectStatus(200, 201));
    librarianToken = libRes.body.access_token;

    const patronRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: patronEmail, password: patronPassword })
      .expect(expectStatus(200, 201));
    patronToken = patronRes.body.access_token;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [librarianEmail, patronEmail] } },
    });
    await app.close();
  });

  describe('Public reads & 404 edge cases', () => {
    it('GET /genres and GET /books succeed publicly', async () => {
      await request(app.getHttpServer()).get('/genres').expect(200);
      await request(app.getHttpServer()).get('/books').expect(200);
    });

    it('returns 404 for non-existent genre and book IDs', async () => {
      await request(app.getHttpServer()).get('/genres/999999').expect(404);
      await request(app.getHttpServer()).get('/books/999999').expect(404);
    });
  });

  describe('Patron RBAC enforcement (403 Forbidden)', () => {
    it('blocks Patron from creating, updating, or deleting genres', async () => {
      await request(app.getHttpServer())
        .post('/genres')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ name: `Blocked Genre ${suffix}`, slug: `blocked-genre-${suffix}` })
        .expect(403);

      await request(app.getHttpServer())
        .patch('/genres/1')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ name: `Blocked Patch ${suffix}` })
        .expect(403);

      await request(app.getHttpServer())
        .delete('/genres/1')
        .set('Authorization', `Bearer ${patronToken}`)
        .expect(403);
    });

    it('blocks Patron from creating, updating, or deleting books', async () => {
      await request(app.getHttpServer())
        .post('/books')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({
          title: 'Blocked Book',
          author: 'Author',
          isbn: `978-${suffix}-01`,
          description: 'Test',
          totalCopies: 2,
          genreId: 1,
        })
        .expect(403);

      await request(app.getHttpServer())
        .patch('/books/1')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ title: 'Blocked Patch' })
        .expect(403);

      await request(app.getHttpServer())
        .delete('/books/1')
        .set('Authorization', `Bearer ${patronToken}`)
        .expect(403);
    });
  });

  describe('Librarian full CRUD lifecycle', () => {
    it(
      'creates, updates, and deletes a genre and a book cleanly',
      async () => {
        const genreName = `E2E Genre ${suffix}`;
        const createGenreRes = await request(app.getHttpServer())
          .post('/genres')
          .set('Authorization', `Bearer ${librarianToken}`)
          .send({ name: genreName, slug: `e2e-genre-${suffix}` })
          .expect(expectStatus(200, 201));

        const genreId = createGenreRes.body.id;
        expect(genreId).toBeDefined();

        const updatedName = `E2E Updated Genre ${suffix}`;
        const patchGenreRes = await request(app.getHttpServer())
          .patch(`/genres/${genreId}`)
          .set('Authorization', `Bearer ${librarianToken}`)
          .send({ name: updatedName })
          .expect(200);
        expect(patchGenreRes.body.name).toBe(updatedName);

        const createBookRes = await request(app.getHttpServer())
          .post('/books')
          .set('Authorization', `Bearer ${librarianToken}`)
          .send({
            title: 'Designing Data-Intensive Systems',
            author: 'Martin Kleppmann',
            isbn: `978-${suffix}-99`,
            description: 'Reliable, scalable, and maintainable systems.',
            totalCopies: 4,
            genreId,
          })
          .expect(expectStatus(200, 201));

        const bookId = createBookRes.body.id;
        expect(bookId).toBeDefined();

        const patchBookRes = await request(app.getHttpServer())
          .patch(`/books/${bookId}`)
          .set('Authorization', `Bearer ${librarianToken}`)
          .send({ totalCopies: 7 })
          .expect(200);
        expect(patchBookRes.body.totalCopies).toBe(7);

        await request(app.getHttpServer())
          .delete(`/books/${bookId}`)
          .set('Authorization', `Bearer ${librarianToken}`)
          .expect(200);

        await request(app.getHttpServer())
          .delete(`/genres/${genreId}`)
          .set('Authorization', `Bearer ${librarianToken}`)
          .expect(200);

        await request(app.getHttpServer()).get(`/books/${bookId}`).expect(404);
        await request(app.getHttpServer()).get(`/genres/${genreId}`).expect(404);
      },
      30000,
    );
  });
});