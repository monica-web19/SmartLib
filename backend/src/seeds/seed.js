import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { LibrarySettings } from '../models/LibrarySettings.js';
import { Reservation } from '../models/Reservation.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';
import { buildQrPayload, formatBookCode, formatCopyId, generateQrDataUrl } from '../utils/qrGenerator.js';

dotenv.config();

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const SAMPLE_BOOKS = [
  { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', ISBN: '9780262046305', category: 'Computer Science', publisher: 'MIT Press', publicationYear: 2022, shelfLocation: 'Rack A-12', description: 'Foundational algorithms and data structures textbook.', copies: 3 },
  { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', ISBN: '9781449373320', category: 'Computer Science', publisher: "O'Reilly Media", publicationYear: 2017, shelfLocation: 'Rack A-14', description: 'Principles of scalable and reliable distributed systems.', copies: 3 },
  { title: 'Operating System Concepts', author: 'Abraham Silberschatz', ISBN: '9781119800361', category: 'Computer Science', publisher: 'Wiley', publicationYear: 2021, shelfLocation: 'Rack A-16', description: 'Processes, concurrency, memory management, and file systems.', copies: 2 },
  { title: 'Computer Networking: A Top-Down Approach', author: 'James F. Kurose', ISBN: '9780136681557', category: 'Computer Science', publisher: 'Pearson', publicationYear: 2020, shelfLocation: 'Rack A-18', description: 'Protocol layers, routing, and network security.', copies: 2 },
  { title: 'Microelectronic Circuits', author: 'Adel S. Sedra, Kenneth C. Smith', ISBN: '9780190853464', category: 'Electrical Engineering', publisher: 'Oxford University Press', publicationYear: 2020, shelfLocation: 'Rack B-04', description: 'Analog and digital circuit design.', copies: 2 },
  { title: 'Signals and Systems', author: 'Alan V. Oppenheim', ISBN: '9780138147570', category: 'Electrical Engineering', publisher: 'Pearson', publicationYear: 2019, shelfLocation: 'Rack B-06', description: 'Continuous and discrete-time signal analysis.', copies: 2 },
  { title: 'Linear Algebra Done Right', author: 'Sheldon Axler', ISBN: '9783031410253', category: 'Mathematics', publisher: 'Springer', publicationYear: 2024, shelfLocation: 'Rack C-08', description: 'Vector spaces, linear maps, and spectral theory.', copies: 2 },
  { title: 'Calculus: Early Transcendentals', author: 'James Stewart', ISBN: '9781337613927', category: 'Mathematics', publisher: 'Cengage', publicationYear: 2020, shelfLocation: 'Rack C-10', description: 'Single and multivariable calculus.', copies: 2 },
  { title: 'Probability and Statistics for Engineers', author: 'Ronald E. Walpole', ISBN: '9780134115856', category: 'Mathematics', publisher: 'Pearson', publicationYear: 2018, shelfLocation: 'Rack C-12', description: 'Statistical inference, distributions, and regression.', copies: 1 },
  { title: 'Principles of Microeconomics', author: 'N. Gregory Mankiw', ISBN: '9780357722862', category: 'Economics', publisher: 'Cengage', publicationYear: 2023, shelfLocation: 'Rack D-02', description: 'Market structure, consumer choice, and welfare.', copies: 2 },
  { title: 'Macroeconomics', author: 'Olivier Blanchard', ISBN: '9780135178966', category: 'Economics', publisher: 'Pearson', publicationYear: 2021, shelfLocation: 'Rack D-04', description: 'Fiscal policy, monetary policy, and economic growth.', copies: 1 },
  { title: "Shigley's Mechanical Engineering Design", author: 'Richard G. Budynas', ISBN: '9781260569995', category: 'Mechanical Engineering', publisher: 'McGraw-Hill', publicationYear: 2021, shelfLocation: 'Rack E-11', description: 'Machine component design and fatigue analysis.', copies: 2 },
  { title: 'Fundamentals of Thermodynamics', author: 'Claus Borgnakke', ISBN: '9781119494966', category: 'Mechanical Engineering', publisher: 'Wiley', publicationYear: 2019, shelfLocation: 'Rack E-14', description: 'Laws of thermodynamics, cycles, and entropy.', copies: 1 },
  { title: 'Molecular Biology of the Cell', author: 'Bruce Alberts', ISBN: '9780393884821', category: 'Biotechnology', publisher: 'W. W. Norton', publicationYear: 2022, shelfLocation: 'Rack F-03', description: 'Cellular mechanisms, genetics, and molecular pathways.', copies: 2 },
  { title: 'Introduction to Electrodynamics', author: 'David J. Griffiths', ISBN: '9781108420419', category: 'Physics', publisher: 'Cambridge University Press', publicationYear: 2017, shelfLocation: 'Rack G-01', description: 'Electrostatics, magnetostatics, and Maxwell equations.', copies: 1 },
];

const DEMO_STUDENTS = Array.from({ length: 10 }, (_, idx) => {
  const num = String(idx + 1).padStart(3, '0');
  const departments = [
    'Computer Science & Engineering',
    'Electrical Engineering',
    'Mathematics',
    'Mechanical Engineering',
    'Economics',
  ];
  const years = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
  return {
    fullName: `Demo Student ${num}`,
    email: `student${num}@smartlib.example.edu`,
    role: 'STUDENT',
    studentId: `STU-DEMO-${num}`,
    department: departments[idx % departments.length],
    academicYear: years[idx % years.length],
    contactNumber: `+91-90000-00${num}`,
    accountStatus: idx === 9 ? 'PENDING' : 'ACTIVE',
  };
});

const DEMO_STAFF = [
  {
    fullName: 'Demo Librarian One',
    email: 'librarian1@smartlib.example.edu',
    role: 'LIBRARIAN',
    employeeId: 'LIB-DEMO-001',
    department: 'Central Library Administration',
    contactNumber: '+91-90000-10001',
    accountStatus: 'ACTIVE',
  },
  {
    fullName: 'Demo Librarian Two',
    email: 'librarian2@smartlib.example.edu',
    role: 'LIBRARIAN',
    employeeId: 'LIB-DEMO-002',
    department: 'Circulation & Acquisitions',
    contactNumber: '+91-90000-10002',
    accountStatus: 'ACTIVE',
  },
  {
    fullName: 'Demo Admin',
    email: 'admin@smartlib.example.edu',
    role: 'ADMIN',
    employeeId: 'ADM-DEMO-001',
    department: 'University IT & Library Governance',
    contactNumber: '+91-90000-10000',
    accountStatus: 'ACTIVE',
  },
  {
    fullName: 'Demo Pending Librarian',
    email: 'pending.librarian@smartlib.example.edu',
    role: 'LIBRARIAN',
    employeeId: 'LIB-DEMO-003',
    department: 'Library Administration',
    contactNumber: '+91-90000-10003',
    accountStatus: 'PENDING',
  },
];

async function seed() {
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 8) {
    throw new Error(
      'Set SEED_DEMO_PASSWORD (at least 8 characters) in backend/.env before running the seed script.'
    );
  }

  await connectDB();

  console.log('Clearing existing SmartLib collections...');
  await Promise.all([
    Transaction.deleteMany({}),
    Reservation.deleteMany({}),
    BookCopy.deleteMany({}),
    Book.deleteMany({}),
    User.deleteMany({}),
    LibrarySettings.deleteMany({}),
  ]);

  const settings = await LibrarySettings.create({
    key: 'default',
    libraryName: 'SmartLib Central University Library',
    borrowingPeriodDays: Number(process.env.BORROWING_PERIOD_DAYS || 14),
    dailyFine: Number(process.env.DAILY_FINE || 5),
    maximumBooksPerStudent: 5,
    reservationEnabled: true,
    gracePeriodDays: 0,
  });

  const passwordHash = await User.hashPassword(demoPassword);

  const staffDocs = await User.insertMany(
    DEMO_STAFF.map((s) => ({ ...s, passwordHash }))
  );
  const studentDocs = await User.insertMany(
    DEMO_STUDENTS.map((s) => ({ ...s, passwordHash }))
  );

  const librarian1 = staffDocs[0];
  const librarian2 = staffDocs[1];

  const createdBooks = [];
  const createdCopies = [];

  let bookSeq = 1;
  for (const item of SAMPLE_BOOKS) {
    const { copies: copyCount, ...bookData } = item;
    const bookCode = formatBookCode(bookSeq);
    bookSeq += 1;
    const book = await Book.create({ ...bookData, bookCode });
    createdBooks.push(book);

    for (let i = 1; i <= copyCount; i += 1) {
      const copyId = formatCopyId(bookCode, i);
      const qrCodeValue = buildQrPayload(copyId);
      const qrImageUrl = await generateQrDataUrl(qrCodeValue);
      const copy = await BookCopy.create({
        copyId,
        bookId: book._id,
        qrCodeValue,
        qrImageUrl,
        status: 'AVAILABLE',
        shelfLocation: book.shelfLocation,
      });
      createdCopies.push(copy);
    }
  }

  // Mark one copy LOST and one DAMAGED for demo testing
  if (createdCopies[5]) {
    await BookCopy.findByIdAndUpdate(createdCopies[5]._id, { status: 'LOST' });
  }
  if (createdCopies[7]) {
    await BookCopy.findByIdAndUpdate(createdCopies[7]._id, { status: 'DAMAGED' });
  }

  // Create active ISSUED transactions (copies 0, 1)
  const issuedSpecs = [
    { copy: createdCopies[0], student: studentDocs[0], librarian: librarian1, issueDaysAgo: 5, dueInDays: 9 },
    { copy: createdCopies[3], student: studentDocs[1], librarian: librarian2, issueDaysAgo: 10, dueInDays: 4 },
  ];

  for (const spec of issuedSpecs) {
    const tx = await Transaction.create({
      studentId: spec.student._id,
      bookId: spec.copy.bookId,
      copyId: spec.copy._id,
      issuedBy: spec.librarian._id,
      issueDate: daysFromNow(-spec.issueDaysAgo),
      dueDate: daysFromNow(spec.dueInDays),
      status: 'ISSUED',
    });
    await BookCopy.findByIdAndUpdate(spec.copy._id, {
      status: 'ISSUED',
      currentTransaction: tx._id,
    });
    await Book.findByIdAndUpdate(spec.copy.bookId, { $inc: { borrowCount: 1 } });
  }

  // Create OVERDUE transactions (copies 4, 6)
  const overdueSpecs = [
    { copy: createdCopies[4], student: studentDocs[2], librarian: librarian1, issueDaysAgo: 20, dueDaysAgo: 6 },
    { copy: createdCopies[6], student: studentDocs[3], librarian: librarian2, issueDaysAgo: 18, dueDaysAgo: 4 },
  ];

  for (const spec of overdueSpecs) {
    const tx = await Transaction.create({
      studentId: spec.student._id,
      bookId: spec.copy.bookId,
      copyId: spec.copy._id,
      issuedBy: spec.librarian._id,
      issueDate: daysFromNow(-spec.issueDaysAgo),
      dueDate: daysFromNow(-spec.dueDaysAgo),
      overdueDays: spec.dueDaysAgo,
      fineAmount: spec.dueDaysAgo * settings.dailyFine,
      status: 'OVERDUE',
    });
    await BookCopy.findByIdAndUpdate(spec.copy._id, {
      status: 'ISSUED',
      currentTransaction: tx._id,
    });
    await Book.findByIdAndUpdate(spec.copy.bookId, { $inc: { borrowCount: 1 } });
  }

  // Create RETURNED transactions (copies 8, 10 — copies remain AVAILABLE)
  const returnedSpecs = [
    { copy: createdCopies[8], student: studentDocs[0], librarian: librarian1, issueDaysAgo: 25, dueDaysAgo: 11, returnedDaysAgo: 12, overdueDays: 0 },
    { copy: createdCopies[10], student: studentDocs[4], librarian: librarian2, issueDaysAgo: 22, dueDaysAgo: 8, returnedDaysAgo: 5, overdueDays: 3 },
  ];

  for (const spec of returnedSpecs) {
    await Transaction.create({
      studentId: spec.student._id,
      bookId: spec.copy.bookId,
      copyId: spec.copy._id,
      issuedBy: spec.librarian._id,
      returnedBy: spec.librarian._id,
      issueDate: daysFromNow(-spec.issueDaysAgo),
      dueDate: daysFromNow(-spec.dueDaysAgo),
      returnDate: daysFromNow(-spec.returnedDaysAgo),
      overdueDays: spec.overdueDays,
      fineAmount: spec.overdueDays * settings.dailyFine,
      finePaid: true,
      status: 'RETURNED',
    });
    await Book.findByIdAndUpdate(spec.copy.bookId, { $inc: { borrowCount: 1 } });
  }

  console.log(`Seed complete:
  - Staff/Librarians: ${staffDocs.length} (2 active librarians, 1 admin, 1 pending librarian)
  - Demo Students: ${studentDocs.length}
  - Book Titles: ${createdBooks.length}
  - Physical Copies: ${createdCopies.length}
  - Transactions: 6 (2 ISSUED, 2 OVERDUE, 2 RETURNED)
  - Settings: ${settings.borrowingPeriodDays} days loan, ₹${settings.dailyFine}/day fine`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
