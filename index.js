import express from "express";
import bodyParser from "body-parser";
import pg from 'pg';
const app = express();
const port = 3000;

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "your_database_name",
  password: "password",
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

async function checkVisisted() {
  const result = await db.query('select country_code from visited_countries')
  let countries = []
  result.rows.forEach((row) => {
    countries.push(row.country_code);
  });
  console.log(countries)
  return countries;

}

app.get("/", async (req, res) => {
  let countries = await checkVisisted();
  res.render('index.ejs', {
    countries: countries, total: countries.length
  })

});

app.post("/add", async (req, res) => {
  const input = req.body['country']
  try {
    const result = await db.query(
      "select country_code from country_and_code where lower(country_name) = $1 ;",
       [input.toLowerCase()])
    const data = result.rows[0]
    const country_code = data.country_code;

    try{

      const adding = await db.query(
        "INSERT INTO visited_countries (country_code) VALUES ($1)",
         [country_code])
      let countries = await checkVisisted();
      res.render('index.ejs',{
        countries: countries, total: countries.length
      });

    }catch(err){
      let countries =await checkVisisted();
      res.render('index.ejs', {countries:countries, total: countries.length ,
        error : 'Country already visited, try diffrent country'
      })
    }

  } catch (error) {
    let countries = await checkVisisted();
    res.render('index.ejs', {
      countries: countries, total: countries.length,
      error: 'Country does not exist , try again check country spelling'
    })
  }
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
