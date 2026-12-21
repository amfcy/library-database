-- =============================================
-- Project : Library Database        File 03 : queries
-- Run them one by one, in order (update and delete change the data)
-- =============================================
use Library_DB;
go

-- ==================== SELECT ====================
-- Q1 : All books
select * from Book;

-- Q2 : Books with price more than 100
select Title, Price
from Book
where Price > 100;

-- Q3 : Books with price between 100 and 140
select Title, Price
from Book
where Price between 100 and 140;

-- Q4 : Books from the most expensive to the cheapest
select Title, Price
from Book
order by Price desc;

-- Q5 : The 3 most expensive books
select top 3 Title, Price
from Book
order by Price desc;

-- Q6 : Authors from Egypt
select * from Author
where Country = 'Egypt';

-- Q7 : Countries of the authors without repeating
select distinct Country
from Author;

-- Q8 : Members whose name starts with M
select * from Member
where Member_Name like 'M%';

-- Q9 : Borrows that are not returned yet
select * from Borrow
where Return_Date is null;

-- Q10 : Members who have a book now
select * from Member
where Member_ID in (select Member_ID
                    from Borrow
                    where Return_Date is null);

-- Q11 : Number of books and the average price
select count(*) as Books, avg(Price) as Average_Price
from Book;

-- Q12 : The most expensive book
select * from Book
where Price = (select max(Price) from Book);

-- Q13 : Number of borrows for each member
select Member_ID, count(*) as Borrows
from Borrow
group by Member_ID;

-- Q14 : Members who borrowed 2 times or more
select Member_ID, count(*) as Borrows
from Borrow
group by Member_ID
having count(*) >= 2;

-- Q15 : Each book with its author (inner join)
select b.Title, a.Author_Name
from Book b
inner join Author a on b.Author_ID = a.Author_ID;

-- Q16 : All authors, even those without books (left join)
select a.Author_Name, b.Title
from Author a
left join Book b on a.Author_ID = b.Author_ID;

-- Q17 : Who borrowed what, and when
select m.Member_Name, b.Title, r.Borrow_Date, r.Return_Date
from Borrow r
inner join Member m on r.Member_ID = m.Member_ID
inner join Book   b on r.Book_ID   = b.Book_ID;

go

-- ==================== UPDATE ====================
-- U1 : Change the price of one book
update Book set Price = 130 where Book_ID = 1;
select * from Book where Book_ID = 1;

-- U2 : Member 1 returned the book of borrow 4
update Borrow set Return_Date = '2026-12-16' where Borrow_ID = 4;
select * from Borrow where Borrow_ID = 4;

-- U3 : Add 10 to the price of all books cheaper than 110
update Book set Price = Price + 10 where Price < 110;
select * from Book;

go

-- ==================== DELETE ====================
-- D1 : Delete an author who has no books
delete from Author where Author_ID = 4;
select * from Author;

-- D2 : Delete books that were never borrowed (sub-query)
delete from Book where Book_ID not in (select Book_ID from Borrow);
select * from Book;

-- D3 : On delete cascade: delete member 3 and his borrows
delete from Member where Member_ID = 3;
select * from Member;
select * from Borrow;

go

-- ==================== THESE MUST GIVE AN ERROR ====================
-- E1 : Primary key: book 1 already exists
insert into Book values (1, 'Test', 50, 1);
go

-- E2 : Check: price must be more than 0
insert into Book values (50, 'Test', -5, 1);
go

-- E3 : Unique: this phone belongs to another member
insert into Member values (50, 'Test', '01000000001');
go

-- E4 : Not null: the name is required
insert into Member values (50, null, '01099999999');
go

-- E5 : Foreign key: there is no author with number 99
insert into Book values (50, 'Test', 50, 99);
go

-- E6 : Foreign key: can not delete an author who has books
delete from Author where Author_ID = 1;
go
