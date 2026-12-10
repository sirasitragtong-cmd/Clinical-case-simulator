import {DatabaseSync} from 'node:sqlite';
export function database(filename){
  const sqlite=new DatabaseSync(filename);
  sqlite.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  class Statement{
    constructor(sql,values=[]){this.sql=sql;this.values=values;}
    bind(...values){return new Statement(this.sql,values);}
    first(column){const row=sqlite.prepare(this.sql).get(...this.values);return row?(column===undefined?{...row}:row[column]):null;}
    all(){return {success:true,results:sqlite.prepare(this.sql).all(...this.values).map(row=>({...row})),meta:{}};}
    run(){const r=sqlite.prepare(this.sql).run(...this.values);return{success:true,results:[],meta:{changes:Number(r.changes),last_row_id:Number(r.lastInsertRowid)}};}
  }
  return {
    prepare(sql){return new Statement(sql);},exec(sql){sqlite.exec(sql);},
    batch(stmts){
      sqlite.exec('BEGIN IMMEDIATE');
      try{const out=stmts.map(q=>/^\s*(SELECT|WITH)\b/i.test(q.sql)||/\bRETURNING\b/i.test(q.sql)?q.all():q.run());sqlite.exec('COMMIT');return out;}
      catch(err){sqlite.exec('ROLLBACK');throw err;}
    },close(){sqlite.close();}
  };
}
