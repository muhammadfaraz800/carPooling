import mongoose, { Schema } from 'mongoose';

const AdminConfigSchema = new Schema(
  {
    fuelPricePerLiter: {
      type: Number,
      required: [true, 'Fuel price per liter is required'],
      min: [0, 'Fuel price cannot be negative'],
      default: 280,
    },
    maintenanceCostPerKm: {
      type: Number,
      required: [true, 'Maintenance cost per km is required'],
      min: [0, 'Maintenance cost cannot be negative'],
      default: 3,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

const AdminConfig =
  mongoose.models?.AdminConfig || mongoose.model('AdminConfig', AdminConfigSchema);

export default AdminConfig;

// Helper to get or create the singleton config
export async function getAdminConfig() {
  let config = await AdminConfig.findOne();
  if (!config) {
    config = await AdminConfig.create({
      fuelPricePerLiter: 280,
      maintenanceCostPerKm: 3,
    });
  }
  return config;
}
