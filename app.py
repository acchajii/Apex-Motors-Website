import os
from datetime import datetime
from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)

# Use DATABASE_URL if provided (e.g. Render PostgreSQL), otherwise fallback to SQLite
database_url = os.environ.get('DATABASE_URL', '').strip()
if database_url:
    if database_url.startswith('postgres://'):
        database_url = database_url.replace('postgres://', 'postgresql://', 1)
    app.config['SQLALCHEMY_DATABASE_URI'] = database_url
else:
    basedir = os.path.abspath(os.path.dirname(__file__))
    os.makedirs('/tmp', exist_ok=True)
    db_path = '/tmp/apex_motors.db' if os.environ.get('RENDER') else os.path.join(basedir, 'apex_motors.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + db_path

app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)


class Vehicle(db.Model):
    __tablename__ = 'vehicles'
    id = db.Column(db.Integer, primary_key=True)
    vin = db.Column(db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(150), nullable=False)
    brand = db.Column(db.String(80), nullable=False, default='Performance')
    model_year = db.Column(db.Integer, nullable=False, default=2026)
    price = db.Column(db.Float, nullable=False)
    horsepower = db.Column(db.String(30), nullable=False)
    zero_to_sixty = db.Column(db.String(20), nullable=False)
    mileage = db.Column(db.String(30), default='0 mi')
    status = db.Column(db.String(20), default='Available')
    image_url = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    bookings = db.relationship('Booking', backref='vehicle', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'vin': self.vin,
            'name': self.name,
            'brand': self.brand,
            'model_year': self.model_year,
            'price': self.price,
            'horsepower': self.horsepower,
            'zero_to_sixty': self.zero_to_sixty,
            'mileage': self.mileage,
            'status': self.status,
            'image_url': self.image_url
        }


class Booking(db.Model):
    __tablename__ = 'bookings'
    id = db.Column(db.Integer, primary_key=True)
    client_name = db.Column(db.String(120), nullable=False)
    client_contact = db.Column(db.String(120), nullable=False)
    vehicle_id = db.Column(db.Integer, db.ForeignKey('vehicles.id'), nullable=False)
    preferred_date = db.Column(db.String(20), nullable=False)
    inquiry_type = db.Column(db.String(40), nullable=False)
    status = db.Column(db.String(20), default='Confirmed')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'client_name': self.client_name,
            'client_contact': self.client_contact,
            'vehicle_id': self.vehicle_id,
            'vehicle_name': self.vehicle.name if self.vehicle else 'Unknown Unit',
            'vehicle_vin': self.vehicle.vin if self.vehicle else 'N/A',
            'preferred_date': self.preferred_date,
            'inquiry_type': self.inquiry_type,
            'status': self.status
        }


def seed_database():
    if Vehicle.query.count() == 0:
        initial_vehicles = [
            Vehicle(
                vin="VIN-911RS01",
                name="Porsche 911 Carrera RS Heritage",
                brand="Porsche",
                model_year=2026,
                price=245000,
                horsepower="518 HP",
                zero_to_sixty="3.0s",
                mileage="120 mi",
                status="Available",
                image_url="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85"
            ),
            Vehicle(
                vin="VIN-AMGGT02",
                name="Mercedes-AMG GT Black Series",
                brand="Mercedes-Benz",
                model_year=2026,
                price=325000,
                horsepower="720 HP",
                zero_to_sixty="2.9s",
                mileage="45 mi",
                status="Available",
                image_url="https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1400&q=85"
            ),
            Vehicle(
                vin="VIN-AMV003",
                name="Aston Martin Vantage F1 Edition",
                brand="Aston Martin",
                model_year=2025,
                price=189000,
                horsepower="528 HP",
                zero_to_sixty="3.5s",
                mileage="890 mi",
                status="Reserved",
                image_url="https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1400&q=85"
            ),
            Vehicle(
                vin="VIN-M4CSL04",
                name="BMW M4 CSL Carbon Coupe",
                brand="BMW",
                model_year=2026,
                price=142500,
                horsepower="543 HP",
                zero_to_sixty="3.4s",
                mileage="15 mi",
                status="Available",
                image_url="https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1400&q=85"
            ),
            Vehicle(
                vin="VIN-RSGT05",
                name="Audi RS e-tron GT Performance",
                brand="Audi",
                model_year=2026,
                price=147000,
                horsepower="637 HP",
                zero_to_sixty="3.1s",
                mileage="210 mi",
                status="Available",
                image_url="https://images.unsplash.com/photo-1614200187524-dc4b892acf16?auto=format&fit=crop&w=1400&q=85"
            ),
            Vehicle(
                vin="VIN-FER006",
                name="Ferrari Roma Rosso Corsa",
                brand="Ferrari",
                model_year=2025,
                price=275000,
                horsepower="612 HP",
                zero_to_sixty="3.3s",
                mileage="1,120 mi",
                status="Sold",
                image_url="https://images.unsplash.com/photo-1592198084033-aade902d1aae?auto=format&fit=crop&w=1400&q=85"
            )
        ]
        db.session.bulk_save_objects(initial_vehicles)
        db.session.commit()

        v1 = Vehicle.query.filter_by(vin="VIN-AMV003").first()
        v2 = Vehicle.query.filter_by(vin="VIN-911RS01").first()
        if v1 and v2:
            b1 = Booking(
                client_name="Elena Rostova",
                client_contact="elena.r@luxuryventures.io",
                vehicle_id=v1.id,
                preferred_date="2026-12-08",
                inquiry_type="Reserve Unit"
            )
            b2 = Booking(
                client_name="Devon Sterling",
                client_contact="+1 (555) 892-3341",
                vehicle_id=v2.id,
                preferred_date="2026-12-09",
                inquiry_type="Test Drive"
            )
            db.session.add_all([b1, b2])
            db.session.commit()


def init_db():
    with app.app_context():
        db.create_all()
        seed_database()


init_db()


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/health')
def health():
    return jsonify({'status': 'ok'}), 200


@app.route('/api/vehicles', methods=['GET'])
def get_vehicles():
    status_filter = request.args.get('status', 'ALL')
    search_query = request.args.get('q', '').strip().lower()

    query = Vehicle.query
    if status_filter != 'ALL':
        query = query.filter_by(status=status_filter)

    vehicles = query.order_by(Vehicle.id.desc()).all()
    result = []
    for v in vehicles:
        if not search_query or search_query in v.name.lower() or search_query in v.vin.lower() or search_query in v.brand.lower():
            result.append(v.to_dict())

    return jsonify(result)


@app.route('/api/vehicles', methods=['POST'])
def create_vehicle():
    data = request.get_json()
    if not data or not data.get('name') or not data.get('vin') or not data.get('price'):
        return jsonify({'error': 'Missing required vehicle fields'}), 400

    existing = Vehicle.query.filter_by(vin=data['vin'].upper()).first()
    if existing:
        return jsonify({'error': f"VIN {data['vin'].upper()} already exists in database"}), 409

    new_vehicle = Vehicle(
        vin=data['vin'].upper(),
        name=data['name'],
        brand=data.get('brand', 'Performance'),
        model_year=int(data.get('model_year', 2026)),
        price=float(data['price']),
        horsepower=data.get('horsepower', '500 HP'),
        zero_to_sixty=data.get('zero_to_sixty', '3.2s'),
        mileage=data.get('mileage', '0 mi'),
        status=data.get('status', 'Available'),
        image_url=data.get('image_url') or 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1400&q=85'
    )
    db.session.add(new_vehicle)
    db.session.commit()
    return jsonify({'message': 'Vehicle added to SQL database', 'vehicle': new_vehicle.to_dict()}), 201


@app.route('/api/vehicles/<int:vehicle_id>/status', methods=['PATCH'])
def update_vehicle_status(vehicle_id):
    vehicle = Vehicle.query.get_or_404(vehicle_id)
    data = request.get_json()
    new_status = data.get('status')
    if new_status not in ['Available', 'Reserved', 'Sold']:
        return jsonify({'error': 'Invalid status value'}), 400

    vehicle.status = new_status
    db.session.commit()
    return jsonify({'message': f'Status updated to {new_status}', 'vehicle': vehicle.to_dict()})


@app.route('/api/vehicles/<int:vehicle_id>', methods=['DELETE'])
def delete_vehicle(vehicle_id):
    vehicle = Vehicle.query.get_or_404(vehicle_id)
    db.session.delete(vehicle)
    db.session.commit()
    return jsonify({'message': 'Vehicle removed from inventory'})


@app.route('/api/bookings', methods=['GET'])
def get_bookings():
    bookings = Booking.query.order_by(Booking.id.desc()).all()
    return jsonify([b.to_dict() for b in bookings])


@app.route('/api/bookings', methods=['POST'])
def create_booking():
    data = request.get_json()
    if not data or not data.get('client_name') or not data.get('vehicle_id') or not data.get('preferred_date'):
        return jsonify({'error': 'Please fill out all required booking fields'}), 400

    vehicle = Vehicle.query.get(int(data['vehicle_id']))
    if not vehicle:
        return jsonify({'error': 'Selected vehicle not found'}), 404

    booking = Booking(
        client_name=data['client_name'],
        client_contact=data['client_contact'],
        vehicle_id=vehicle.id,
        preferred_date=data['preferred_date'],
        inquiry_type=data.get('inquiry_type', 'Test Drive')
    )
    db.session.add(booking)

    if booking.inquiry_type == 'Reserve Unit' and vehicle.status == 'Available':
        vehicle.status = 'Reserved'

    db.session.commit()
    return jsonify({'message': 'Appointment saved to SQL database', 'booking': booking.to_dict()}), 201


@app.route('/api/bookings/<int:booking_id>', methods=['DELETE'])
def delete_booking(booking_id):
    booking = Booking.query.get_or_404(booking_id)
    db.session.delete(booking)
    db.session.commit()
    return jsonify({'message': 'Booking deleted'})


@app.route('/api/stats', methods=['GET'])
def get_stats():
    vehicles = Vehicle.query.all()
    total_value = sum(v.price for v in vehicles)
    available_count = sum(1 for v in vehicles if v.status == 'Available')
    reserved_count = sum(1 for v in vehicles if v.status == 'Reserved')
    sold_count = sum(1 for v in vehicles if v.status == 'Sold')
    bookings_count = Booking.query.count()

    return jsonify({
        'total_value': total_value,
        'total_units': len(vehicles),
        'available': available_count,
        'reserved': reserved_count,
        'sold': sold_count,
        'bookings_count': bookings_count
    })


@app.route('/api/reset', methods=['POST'])
def reset_database():
    db.drop_all()
    db.create_all()
    seed_database()
    return jsonify({'message': 'Database reset and re-seeded successfully'})


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=True, host='0.0.0.0', port=port)
  
