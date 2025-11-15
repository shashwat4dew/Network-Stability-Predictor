import os
from dataclasses import dataclass

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
DATA_PATH = os.path.join(DATA_DIR, "synthetic_network_samples.csv")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "synthetic_model.pkl")


@dataclass
class SyntheticConfig:
    n_samples: int = 600
    stable_ratio: float = 0.6
    random_seed: int = 42


def build_dataset(config: SyntheticConfig) -> pd.DataFrame:
    rng = np.random.default_rng(config.random_seed)
    n_stable = int(config.n_samples * config.stable_ratio)
    n_unstable = config.n_samples - n_stable

    total_samples = n_stable + n_unstable

    # Severity captures combined network/weather stress.
    stable_severity = np.clip(
        rng.normal(loc=0.28, scale=0.12, size=n_stable), 0.0, 1.0
    )
    unstable_severity = np.clip(
        rng.normal(loc=0.68, scale=0.18, size=n_unstable), 0.0, 1.0
    )
    severity = np.concatenate([stable_severity, unstable_severity])

    weather_volatility = np.clip(
        severity + rng.normal(0, 0.12, size=total_samples), 0.0, 1.0
    )

    def noisy(values: np.ndarray, scale: float) -> np.ndarray:
        return values + rng.normal(0, scale, size=values.shape)

    latency = np.clip(noisy(35 + severity * 140, 12), 10, 400)
    jitter = np.clip(noisy(2 + severity * 18, 3), 0.2, 55)
    packet_loss = np.clip(noisy(0.05 + (severity**1.4) * 6, 0.6), 0, 30)
    download = np.clip(
        noisy(120 - severity * 70 - weather_volatility * 30, 12), 0.5, 220
    )
    upload = np.clip(noisy(45 - severity * 30 - weather_volatility * 20, 6), 0.2, 90)
    hops = np.clip(
        np.round(noisy(7 + severity * 6 + weather_volatility * 3, 1.8)), 3, 32
    )

    temp = np.clip(
        noisy(
            22
            + weather_volatility * rng.normal(10, 4, size=total_samples)
            + rng.normal(0, 3, size=total_samples),
            4,
        ),
        -20,
        45,
    )
    humidity = np.clip(noisy(45 + weather_volatility * 40, 10), 5, 100)
    wind = np.clip(noisy(3 + weather_volatility * 18, 4), 0, 50)
    rain = np.clip(noisy(weather_volatility * 20, 6), 0, 70)
    pressure = np.clip(noisy(1015 - weather_volatility * 28, 5), 930, 1040)
    clouds = np.clip(noisy(25 + weather_volatility * 60, 18), 0, 100)

    outlier_mask = rng.random(total_samples) < 0.07
    latency[outlier_mask] *= rng.uniform(1.3, 1.8, outlier_mask.sum())
    packet_loss[outlier_mask] = np.clip(
        packet_loss[outlier_mask] + rng.uniform(4, 12, outlier_mask.sum()), 0, 35
    )
    download[outlier_mask] = np.clip(
        download[outlier_mask] - rng.uniform(20, 60, outlier_mask.sum()), 0.2, 220
    )
    rain[outlier_mask] = np.clip(
        rain[outlier_mask] + rng.uniform(8, 25, outlier_mask.sum()), 0, 90
    )
    pressure[outlier_mask] = np.clip(
        pressure[outlier_mask] - rng.uniform(5, 18, outlier_mask.sum()), 920, 1040
    )

    stability_score = np.clip(
        noisy(1.05 - 0.6 * severity - 0.35 * weather_volatility, 0.08), 0, 1
    )

    labels = (severity <= 0.55).astype(int)
    flip_mask = rng.random(total_samples) < 0.05
    labels[flip_mask] = 1 - labels[flip_mask]

    hours_ahead = rng.choice(
        [1, 2, 3, 4, 6], size=total_samples, p=[0.26, 0.26, 0.22, 0.16, 0.10]
    )

    df = pd.DataFrame(
        {
            "latency": latency,
            "jitter": jitter,
            "packet_loss": packet_loss,
            "download": download,
            "upload": upload,
            "hops": hops,
            "temp": temp,
            "humidity": humidity,
            "wind": wind,
            "rain": rain,
            "pressure": pressure,
            "clouds": clouds,
            "stability_label": labels,
            "stability_score": stability_score,
            "hours_ahead": hours_ahead,
        }
    )

    return df.sample(frac=1, random_state=config.random_seed).reset_index(drop=True)


def train_model(df: pd.DataFrame) -> GradientBoostingClassifier:
    feature_cols = [
        "latency",
        "jitter",
        "packet_loss",
        "download",
        "upload",
        "hops",
        "temp",
        "humidity",
        "wind",
        "rain",
        "pressure",
        "clouds",
        "stability_score",
        "hours_ahead",
    ]

    X = df[feature_cols]
    y = df["stability_label"]

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )

    model = GradientBoostingClassifier(random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    f1 = f1_score(y_test, y_pred)
    print("GradientBoostingClassifier F1-score:", round(f1, 3))
    print(classification_report(y_test, y_pred))

    joblib.dump(
        {
            "model": model,
            "scaler": scaler,
            "features": feature_cols,
        },
        MODEL_PATH,
    )
    print(f"Saved trained model to {MODEL_PATH}")

    return model


def main():
    config = SyntheticConfig()
    df = build_dataset(config)

    os.makedirs(DATA_DIR, exist_ok=True)
    df.to_csv(DATA_PATH, index=False)
    print(f"Generated synthetic dataset with {len(df)} rows at {DATA_PATH}")

    train_model(df)


if __name__ == "__main__":
    main()

