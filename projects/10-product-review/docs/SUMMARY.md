# Product Review — Project Initialization Summary

## Project Overview

A Deep Learning project that analyzes customer product reviews and predicts their sentiment using PyTorch.

**Goal:** Establish a clean, maintainable project structure before implementing deep learning models.

**Technology Stack:**
- Python
- PyTorch
- NumPy, Pandas
- Matplotlib
- Scikit-learn
- Jupyter
- Pytest
- Ruff

---

## 1. Create the Project

```bash
# Install uv if not already installed
pip install uv

# Create the project
uv init --package product-review
cd product-review
```

This initializes a Python package with `pyproject.toml` and a `src/` directory.

---

## 2. Install Dependencies

### Core Dependencies

```bash
uv add torch torchvision torchaudio
uv add numpy pandas matplotlib scikit-learn
uv add jupyter
```

### Development Dependencies

```bash
uv add --dev pytest ruff
```

| Purpose      | Tool              |
|--------------|-------------------|
| Build/train neural networks   | PyTorch          |
| Numerical computations        | NumPy            |
| Dataset manipulation          | Pandas           |
| Data visualization            | Matplotlib       |
| Data preprocessing/evaluation | Scikit-learn     |
| Experiments                   | Jupyter          |
| Automated testing             | Pytest           |
| Linting and code quality      | Ruff             |

*For GPU acceleration, configure the appropriate PyTorch installation based on your NVIDIA/CUDA environment.*

---

## 3. Create Project Structure

Create the following directories and files:

```
product-review/
│
├── data/
│   ├── raw/
│   ├── processed/
│   └── README.md
│
├── notebooks/
│   ├── 01-data-exploration.ipynb
│   ├── 02-neural-network-basics.ipynb
│   └── README.md
│
├── models/
│   └── README.md
│
├── experiments/
│   └── README.md
│
├── src/
│   └── product_review/
│       ├── __init__.py
│       ├── data/
│       │   └── __init__.py
│       ├── preprocessing/
│       │   └── __init__.py
│       ├── models/
│       │   └── __init__.py
│       ├── training/
│       │   └── __init__.py
│       └── evaluation/
│           └── __init__.py
│
├── tests/
│   └── README.md
│
├── docs/
│   ├── architecture.md
│   ├── learning-notes.md
│   └── SUMMARY.md
│
├── .gitignore
├── pyproject.toml
├── README.md
└── uv.lock
```

**PowerShell alternative:**

```powershell
$dirs = @(
    "data/raw",
    "data/processed",
    "notebooks",
    "models",
    "experiments",
    "src/product_review/data",
    "src/product_review/preprocessing",
    "src/product_review/models",
    "src/product_review/training",
    "src/product_review/evaluation",
    "tests",
    "docs"
)

$dirs | ForEach-Object {
    New-Item -ItemType Directory -Force -Path $_
}
```

---

## 4. Define Project README

Create `README.md` with project overview, learning objectives, technology stack, architecture, and project status.

---

## 5. Configure Git

```bash
git init
git add .
git commit -m "product-review: initialize deep learning project"
```

---

## 6. Verify the Environment

```bash
uv run python --version
uv run python -c "import torch; print(torch.__version__)"
uv run python -c "import numpy, pandas, sklearn; print('Dependencies OK')"
uv run pytest
uv run ruff check .
```

---

## 7. Initial Architecture

The project follows a modular structure:

- **Data:** Dataset storage and management
- **Preprocessing:** Data cleaning and transformation
- **Models:** Neural network architectures
- **Training:** Model training workflows
- **Evaluation:** Model performance evaluation

**Project Status:** In Progress — Stage 3: Deep Learning Engineering

---

## 8. Git Commands Summary

```bash
# Initial commit
git add .
git commit -m "product-review: initialize deep learning project"

# After implementing MLP architecture
git add .
git commit -m "product-review: implement initial neural network architecture"
```

---

## 9. Next Steps

**Day 37: Neural Network Architecture** — Design the neural network for product-review sentiment classification, understand its layers and data flow, and implement it in PyTorch.

**Day 38: Activation Functions** — Understand why neural networks need activation functions, examine ReLU, Sigmoid, Tanh, and Softmax, and determine which activations belong in the product-review architecture.