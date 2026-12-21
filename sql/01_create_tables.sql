-- =============================================
-- Project : Library Database        File 01 : database + tables
-- WARNING : running this file deletes the old copy of Library_DB
-- =============================================
use master;
go
if db_id('Library_DB') is not null
begin
    alter database Library_DB set single_user with rollback immediate;
    drop database Library_DB;
end
go
create database Library_DB;
go
use Library_DB;
go

-- 1) Author
create table Author
(
    Author_ID    int          not null,
    Author_Name  nvarchar(50) not null,
    Country      nvarchar(30) not null constraint Author_Country_def default 'Egypt',

    constraint Author_pk primary key (Author_ID)
);
go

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
go

-- 3) Member
create table Member
(
    Member_ID    int          not null,
    Member_Name  nvarchar(50) not null,
    Phone        varchar(11)  not null,

    constraint Member_pk            primary key (Member_ID),
    constraint Member_Phone_unique  unique (Phone)
);
go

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
go
