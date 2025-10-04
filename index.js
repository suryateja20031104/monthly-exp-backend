const express = require('express');
const fs = require('fs');
const cors = require('cors');
const dotenv = require('dotenv');

const app = express();
app.use(express.json());
app.use(cors());
dotenv.config();

app.get('/', (req, res) => {
  res.status(200).json({
    message: "Fetched successfully",
    data: JSON.parse(fs.readFileSync('data.json', 'utf-8'))
  });
});

app.get('/getMonthly/:month/:year', (req, res) => {
  const { month, year } = req.params;

  try {
    const data = JSON.parse(fs.readFileSync('data.json', 'utf-8'));
    if (!data[year]) {
      return res.status(404).json({ message: `No data found for year ${year}` });
    }
    if (!data[year][month]) {
      return res.status(404).json({ message: `No data found for month ${month} in year ${year}` });
    }
    res.status(200).json({
      message: "Monthly data fetched successfully",
      month,
      year,
      data: data[year][month]
    });

  } catch (error) {
    console.error("Error reading data.json:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

app.patch('/updateExpenditure', (req, res) => {
  const { year, month, date, slot, amount } = req.body;

  if (!year || !month || !date || !slot || amount === undefined) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const fileData = fs.readFileSync('data.json', 'utf-8');
    const data = fileData ? JSON.parse(fileData) : {};

    if (!data[year]) data[year] = {};
    if (!data[year][month]) data[year][month] = {};
    if (!data[year][month][date]) {
      data[year][month][date] = {
        morning: 0,
        afternoon: 0,
        evening: 0,
        night: 0
      };
    }

    data[year][month][date][slot]+= amount;

    fs.writeFileSync('data.json', JSON.stringify(data, null, 2));

    res.status(200).json({
      message: `Expenditure updated successfully for ${date}-${month}-${year}`,
      updatedData: data[year][month][date]
    });

  } catch (error) {
    console.error("Error updating data:", error);
    res.status(500).json({ message: "Error updating data" });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`✅ Server is running on port ${process.env.PORT || 5000}`);
});
