CREATE TABLE lines (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code text NOT NULL UNIQUE CHECK (char_length(trim(code)) > 0),
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE routes (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  line_id integer NOT NULL REFERENCES lines(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  direction text NOT NULL CHECK (direction IN ('outbound', 'inbound', 'circular')),
  fare_cents integer NOT NULL DEFAULT 0 CHECK (fare_cents >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (line_id, name, direction)
);

CREATE TABLE stops (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  zone text NOT NULL CHECK (char_length(trim(zone)) > 0),
  latitude double precision CHECK (latitude IS NULL OR (latitude >= -90 AND latitude <= 90)),
  longitude double precision CHECK (longitude IS NULL OR (longitude >= -180 AND longitude <= 180)),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (name, zone)
);

CREATE TABLE route_stops (
  route_id integer NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  stop_id integer NOT NULL REFERENCES stops(id) ON DELETE CASCADE,
  stop_order integer NOT NULL CHECK (stop_order >= 1),
  eta_minutes integer NOT NULL DEFAULT 0 CHECK (eta_minutes >= 0),
  PRIMARY KEY (route_id, stop_id),
  UNIQUE (route_id, stop_order)
);

CREATE TABLE schedules (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  route_id integer NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  departure_time time NOT NULL,
  day_type text NOT NULL CHECK (day_type IN ('weekday', 'saturday', 'sunday', 'holiday')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (route_id, departure_time, day_type)
);