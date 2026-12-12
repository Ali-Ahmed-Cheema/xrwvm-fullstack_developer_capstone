const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const port = Number(process.env.PORT || 3030);
const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/dealershipsDB';
const reviewsData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'reviews.json'), 'utf8')
);
const dealershipsData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'dealerships.json'), 'utf8')
);
const Reviews = require('./review');
const Dealerships = require('./dealership');

function createApp(models = { Reviews, Dealerships }) {
  const app = express();
  const { Reviews: ReviewModel, Dealerships: DealershipModel } = models;

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  app.get('/', (req, res) => {
    res.send('Welcome to the Best Cars dealership API');
  });

  app.get('/fetchReviews', async (req, res) => {
    try {
      res.json(await ReviewModel.find().sort({ id: 1 }).lean());
    } catch (error) {
      console.error('Unable to fetch reviews:', error);
      res.status(500).json({ error: 'Unable to fetch reviews.' });
    }
  });

  app.get('/fetchReviews/dealer/:id', async (req, res) => {
    try {
      const dealerId = Number(req.params.id);
      if (!Number.isInteger(dealerId)) {
        return res.status(400).json({ error: 'Dealer ID must be an integer.' });
      }
      res.json(
        await ReviewModel.find({ dealership: dealerId }).sort({ id: 1 }).lean()
      );
    } catch (error) {
      console.error('Unable to fetch dealer reviews:', error);
      res.status(500).json({ error: 'Unable to fetch dealer reviews.' });
    }
  });

  app.get('/fetchDealers', async (req, res) => {
    try {
      res.json(await DealershipModel.find().sort({ id: 1 }).lean());
    } catch (error) {
      console.error('Unable to fetch dealerships:', error);
      res.status(500).json({ error: 'Unable to fetch dealerships.' });
    }
  });

  app.get('/fetchDealers/:state', async (req, res) => {
    try {
      const state = req.params.state.trim();
      if (!state) {
        return res.status(400).json({ error: 'State is required.' });
      }
      const escapedState = state.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      res.json(
        await DealershipModel.find({
          state: new RegExp(`^${escapedState}$`, 'i'),
        })
          .sort({ id: 1 })
          .lean()
      );
    } catch (error) {
      console.error('Unable to filter dealerships:', error);
      res.status(500).json({ error: 'Unable to filter dealerships.' });
    }
  });

  app.get('/fetchDealer/:id', async (req, res) => {
    try {
      const dealerId = Number(req.params.id);
      if (!Number.isInteger(dealerId)) {
        return res.status(400).json({ error: 'Dealer ID must be an integer.' });
      }
      const dealer = await DealershipModel.findOne({ id: dealerId }).lean();
      if (!dealer) {
        return res.status(404).json({ error: 'Dealer not found.' });
      }
      res.json(dealer);
    } catch (error) {
      console.error('Unable to fetch dealer:', error);
      res.status(500).json({ error: 'Unable to fetch dealer.' });
    }
  });

  app.post('/insert_review', async (req, res) => {
    const data = req.body;
    const required = [
      'name',
      'dealership',
      'review',
      'purchase_date',
      'car_make',
      'car_model',
      'car_year',
    ];
    if (!data || required.some((field) => data[field] === undefined || data[field] === '')) {
      return res.status(400).json({ error: 'All review fields are required.' });
    }
    const dealership = Number(data.dealership);
    const carYear = Number(data.car_year);
    if (!Number.isInteger(dealership) || !Number.isInteger(carYear)) {
      return res.status(400).json({ error: 'Dealership and car year must be integers.' });
    }
    try {
      const latestReview = await ReviewModel.findOne()
        .sort({ id: -1 })
        .select({ id: 1 })
        .lean();
      const review = await ReviewModel.create({
        id: latestReview ? latestReview.id + 1 : 1,
        name: String(data.name),
        dealership,
        review: String(data.review),
        purchase: data.purchase !== false,
        purchase_date: String(data.purchase_date),
        car_make: String(data.car_make),
        car_model: String(data.car_model),
        car_year: carYear,
      });
      res.status(201).json(review);
    } catch (error) {
      console.error('Unable to insert review:', error);
      res.status(500).json({ error: 'Unable to insert review.' });
    }
  });

  return app;
}

async function start() {
  await mongoose.connect(mongoUrl);
  if (await Reviews.estimatedDocumentCount() === 0) {
    await Reviews.insertMany(reviewsData.reviews);
  }
  if (await Dealerships.estimatedDocumentCount() === 0) {
    await Dealerships.insertMany(dealershipsData.dealerships);
  }
  return createApp().listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start dealership API:', error);
    process.exitCode = 1;
  });
}

module.exports = { createApp, start };
