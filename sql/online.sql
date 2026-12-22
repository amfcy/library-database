-- =============================================
-- Project : Library Database (online version)
-- Paste this whole file into an online SQL Server editor and press Run.
-- It creates the 4 tables and inserts the data.
-- Then add any query from 03_queries.sql under it.
-- =============================================

-- 1) Author
create table Author
(
    Author_ID    int          not null,
    Author_Name  nvarchar(50) not null,
    Country      nvarchar(30) not null constraint Author_Country_def default 'Egypt',

    constraint Author_pk primary key (Author_ID)
);
-- 2) Book      (one Author : many Books)
create table Book
(
    Book_ID    int          not null,
    Title      nvarchar(80) not null,
    Price      money        not null,
    Author_ID  int          not null,

    constraint Book_pk         primary key (Book_ID),
    constraint Book_Price_chk  check (Price > 0),
    constraint Book_Author_fk  foreign key (Author_ID) references Author (Author_ID)
);
-- 3) Member
create table Member
(
    Member_ID    int          not null,
    Member_Name  nvarchar(50) not null,
    Phone        varchar(11)  not null,

    constraint Member_pk            primary key (Member_ID),
    constraint Member_Phone_unique  unique (Phone)
);
-- 4) Borrow    (one Book : many Borrows)   (one Member : many Borrows)
create table Borrow
(
    Borrow_ID    int  not null,
    Borrow_Date  date not null constraint Borrow_Date_def default getdate(),
    Return_Date  date null,          -- null = the book is not returned yet
    Book_ID      int  not null,
    Member_ID    int  not null,

    constraint Borrow_pk         primary key (Borrow_ID),
    constraint Borrow_Book_fk    foreign key (Book_ID)   references Book (Book_ID),
    constraint Borrow_Member_fk  foreign key (Member_ID) references Member (Member_ID)
                                 on delete cascade
);
-- Country is not written, so it takes the default 'Egypt'
insert into Author (Author_ID, Author_Name)
values (1, 'Naguib Mahfouz'),
       (2, 'Taha Hussein');

insert into Author (Author_ID, Author_Name, Country)
values (3, 'Agatha Christie', 'England'),
       (4, 'Victor Hugo',     'France');      -- no books yet
insert into Book (Book_ID, Title, Price, Author_ID)
values (1, 'Midaq Alley',            120, 1),
       (2, 'The Thief and the Dogs', 100, 1),
       (3, 'The Days',                90, 2),
       (4, 'Death on the Nile',      150, 3),
       (5, 'The ABC Murders',        140, 3);   -- never borrowed
insert into Member (Member_ID, Member_Name, Phone)
values (1, 'Ali Hassan',  '01000000001'),
       (2, 'Mona Said',   '01000000002'),
       (3, 'Karim Adel',  '01000000003'),
       (4, 'Salma Nabil', '01000000004');       -- never borrowed
insert into Borrow (Borrow_ID, Borrow_Date, Return_Date, Book_ID, Member_ID)
values (1, '2026-11-01', '2026-11-10', 1, 1),
       (2, '2026-11-05', '2026-11-15', 4, 2),
       (3, '2026-11-20', '2026-11-28', 1, 2),
       (4, '2026-12-01', null,         3, 1),
       (5, '2026-12-05', null,         2, 3),
       (6, '2026-12-10', null,         4, 1);
select * from Author;
select * from Book;
select * from Member;
select * from Borrow;
