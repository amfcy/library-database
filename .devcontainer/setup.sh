#!/usr/bin/env bash
set -e
# install sqlcmd (command line tool)
if ! command -v sqlcmd >/dev/null; then
  curl -sSL https://github.com/microsoft/go-sqlcmd/releases/latest/download/sqlcmd-linux-amd64.tar.bz2 | sudo tar -xjf - -C /usr/local/bin sqlcmd
fi
# wait for SQL Server to start
for i in $(seq 1 60); do
  if sqlcmd -S localhost -U sa -P 'Library@2026' -C -Q "select 1" >/dev/null 2>&1; then break; fi
  echo "Waiting for SQL Server... ($i)"; sleep 3
done
# create Library_DB and insert the data
sqlcmd -S localhost -U sa -P 'Library@2026' -C -i sql/01_create_tables.sql
sqlcmd -S localhost -U sa -P 'Library@2026' -C -i sql/02_insert_data.sql
echo "Library_DB is ready."
