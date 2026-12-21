-- =============================================
-- File 02 : insert data   (Author and Member and Book before Borrow)
-- =============================================
use Library_DB;
go

-- Country is not written, so it takes the default 'Egypt'
insert into Author (Author_ID, Author_Name)
values (1, 'Naguib Mahfouz'),
       (2, 'Taha Hussein');

insert into Author (Author_ID, Author_Name, Country)
values (3, 'Agatha Christie', 'England'),
       (4, 'Victor Hugo',     'France');      -- no books yet
go

insert into Book (Book_ID, Title, Price, Author_ID)
values (1, 'Midaq Alley',            120, 1),
       (2, 'The Thief and the Dogs', 100, 1),
       (3, 'The Days',                90, 2),
       (4, 'Death on the Nile',      150, 3),
       (5, 'The ABC Murders',        140, 3);   -- never borrowed
go

insert into Member (Member_ID, Member_Name, Phone)
values (1, 'Ali Hassan',  '01000000001'),
       (2, 'Mona Said',   '01000000002'),
       (3, 'Karim Adel',  '01000000003'),
       (4, 'Salma Nabil', '01000000004');       -- never borrowed
go

insert into Borrow (Borrow_ID, Borrow_Date, Return_Date, Book_ID, Member_ID)
values (1, '2026-11-01', '2026-11-10', 1, 1),
       (2, '2026-11-05', '2026-11-15', 4, 2),
       (3, '2026-11-20', '2026-11-28', 1, 2),
       (4, '2026-12-01', null,         3, 1),
       (5, '2026-12-05', null,         2, 3),
       (6, '2026-12-10', null,         4, 1);
go

select * from Author;
select * from Book;
select * from Member;
select * from Borrow;
go
