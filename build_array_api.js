const API_URL = "https://matthew-dean-brown.github.io/lifechoices_api/";
const TODAY = new Date("2026-12-01");

// Arrays
const bookSummaries = [];
let memberFullNames = [];
let uniqueGenresponse = [];
let outOfStockBooks = [];
let overdueLoans = [];
let memberLoanCounts = [];


async function buildLibraryViewModels() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch library data (${response.status})`);
    }

    const data = await response.json();
    const books = data.books ?? [];
    const authors = data.authors ?? [];
    const members = data.members ?? [];
    const loans = data.loans ?? [];

    // TODO: Create an empty array and use forEach() and push() to fill it with { title, genre } objects from the books
    books.forEach((book) => {
      bookSummaries.push({
        title: book.title,
        genre: book.genre,
      });
    });
    console.log("Book summaries:", bookSummaries);

    // TODO: Use map() to build an array of member full names
    memberFullNames = members.map((member) =>
      `${member.firstName} ${member.lastName}`.trim()
    );
    console.log("Member full names:", memberFullNames);

    // TODO: Build an array of all the genresponse, with no duplicates
    uniqueGenresponse = [...new Set(books.map((book) => book.genre).filter(Boolean))];
    console.log("Unique genresponse:", uniqueGenresponse);

    // TODO: Build an array of the books that are out of stock (available is 0)
    outOfStockBooks = books.filter((book) => book.available === 0);
    console.log("Out of stock books:", outOfStockBooks);

    // TODO: Build an array of overdue loans: not yet returned and due before today (2026-12-01)
    const bookMap = new Map(books.map((book) => [book.id, book]));
    const memberMap = new Map(members.map((member) => [member.id, member]));

    overdueLoans = loans
      .filter((loan) => loan.returned === null && new Date(loan.due) < TODAY)
      .map((loan) => ({
        ...loan,
        bookTitle: bookMap.get(loan.bookId)?.title ?? "Unknown Book",
        memberName: memberMap.get(loan.memberId)
          ? `${memberMap.get(loan.memberId).firstName} ${memberMap.get(loan.memberId).lastName}`
          : "Unknown Member",
      }));
    console.log("Overdue loans as of 2026-12-01:", overdueLoans);

    // TODO: Combine the members and loans to build an array of { name, totalLoans } objects
    const loanCountByMember = new Map();
    loans.forEach((loan) => {
      const currentCount = loanCountByMember.get(loan.memberId) ?? 0;
      loanCountByMember.set(loan.memberId, currentCount + 1);
    });

    memberLoanCounts = members.map((member) => ({
      name: `${member.firstName} ${member.lastName}`.trim(),
      totalLoans: loanCountByMember.get(member.id) ?? 0,
    }));
    console.log("Member loan counts:", memberLoanCounts);

    // BONUS TODO: Use template literals to display one of your arrays as an HTML list on a web page
    function renderOutOfStockList(booksToRender, targetId = "app") {
  const itemsHtml =
    booksToRender.length > 0
      ? booksToRender
          .map((book) => `<li><strong>${book.title}</strong> (${book.genre})</li>`)
          .join("")
      : "<li>All books are currently in stock.</li>";

  const html = `
    <h2>Out of Stock Books</h2>
    <ul>${itemsHtml}</ul>
  `.trim();

  if (typeof document !== "undefined") {
    const container = document.getElementById(targetId);
    if (container) {
      container.innerHTML = html;
    }
  }

  return html;
}
    
    const outOfStockHtml = renderOutOfStockList(outOfStockBooks, "app");
    console.log(`Out of stock HTML:
    ${outOfStockHtml}`);
  } catch (error) {
    console.error("Error building library view models:", error);
  }
}

buildLibraryViewModels();