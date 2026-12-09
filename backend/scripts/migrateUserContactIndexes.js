import mongoose from 'mongoose'
import { config } from '../src/config/env.js'

async function findDuplicates(field, normalizedExpression) {
  return mongoose.connection.db.collection('users').aggregate([
    { $match: { [field]: { $type: 'string', $ne: '' } } },
    { $group: { _id: normalizedExpression, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 1 },
  ]).toArray()
}

async function migrate() {
  await mongoose.connect(config.MONGODB_URI)
  const users = mongoose.connection.db.collection('users')
  const duplicateEmails = await findDuplicates('email', { $toLower: '$email' })
  const duplicateMobiles = await findDuplicates('mobile', '$mobile')
  if (duplicateEmails.length || duplicateMobiles.length) {
    throw new Error('Duplicate email or mobile contacts exist. Resolve them before running this migration.')
  }

  const indexes = await users.indexes()
  for (const index of indexes) {
    const isContactIndex = index.key?.email === 1 || index.key?.mobile === 1
    const expectedName = index.key?.email === 1 ? 'email_unique_partial' : 'mobile_unique_partial'
    if (isContactIndex && index.unique && index.name !== expectedName) {
      await users.dropIndex(index.name)
    }
  }

  await users.createIndex(
    { email: 1 },
    { name: 'email_unique_partial', unique: true, partialFilterExpression: { email: { $type: 'string' } } },
  )
  await users.createIndex(
    { mobile: 1 },
    { name: 'mobile_unique_partial', unique: true, partialFilterExpression: { mobile: { $type: 'string' } } },
  )
  console.log('Auth contact indexes migrated successfully.')
}

try {
  await migrate()
} catch (error) {
  console.error('[auth index migration]', error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
