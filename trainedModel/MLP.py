"""
MLP (Multi-Layer Perceptron) Classification Model
Neural Network with epoch-based training and loss tracking
"""

from pathlib import Path
from copy import deepcopy
import json
from imblearn.over_sampling import SMOTE

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR.parent / "data"

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.neural_network import MLPClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    accuracy_score, 
    classification_report, 
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    log_loss
)
import warnings
import joblib  # For saving/loading models
warnings.filterwarnings('ignore')

# Set random seed for reproducibility
np.random.seed(42)

class MLPModel:
    """
    MLP Model with comprehensive training, validation, and testing
    """
    
    def __init__(self):
        self.scaler = StandardScaler()
        self.best_model = None
        self.history = {
            'train_accuracy': [],
            'val_accuracy': [],
            'test_accuracy': None,
            'train_loss': [],
            'val_loss': [],
            'epochs_completed': 0
        }
    
    def load_actual_data(self, train_path=DATA_DIR / 'ai4i2020_train.csv', test_path=DATA_DIR / 'ai4i2020_test.csv'):
        """
        Load actual predictive maintenance dataset
        """
        try:
            # Load training data
            df_train = pd.read_csv(train_path)
            print(f"Training data loaded: {df_train.shape[0]} samples")
            
            # Load test data
            df_test = pd.read_csv(test_path)
            print(f"Test data loaded: {df_test.shape[0]} samples")
            
            # Separate features and target from training data
            X_train_full = df_train.drop('Failure_Type', axis=1).values
            y_train_full = df_train['Failure_Type'].values
            
            # Separate features and target from test data
            X_test = df_test.drop('Failure_Type', axis=1).values
            y_test = df_test['Failure_Type'].values
            
            print(f"Number of features: {X_train_full.shape[1]}")
            print(f"Number of classes: {len(np.unique(y_train_full))}")
            print(f"Class distribution: {np.bincount(y_train_full)}")
            
            return X_train_full, y_train_full, X_test, y_test
            
        except FileNotFoundError as e:
            print(f"Error: Data file not found - {e}")
            raise
    
    def prepare_data_with_existing_test(self, X_train_full, y_train_full, X_test, y_test, val_size=1/9):
        """
        Split training data into train and validation sets
        Test set is already provided separately
        """
        # Split train into train and validation
        X_train, X_val, y_train, y_val = train_test_split(
            X_train_full, y_train_full, test_size=val_size, random_state=42, stratify=y_train_full
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_val_scaled = self.scaler.transform(X_val)
        X_test_scaled = self.scaler.transform(X_test)
        
        print(f"\nData split:")
        print(f"  Training set: {X_train.shape[0]} samples")
        print(f"  Validation set: {X_val.shape[0]} samples")
        print(f"  Independent test set: {X_test.shape[0]} samples")
        
        self.split_counts = {'train_before_smote': len(y_train), 'validation': len(y_val), 'test': len(y_test)}
        X_train_scaled, y_train = SMOTE(k_neighbors=3, random_state=42).fit_resample(X_train_scaled, y_train)
        self.split_counts['train_after_smote'] = len(y_train)
        print(f"  Training after SMOTE: {len(y_train)} samples")
        print(f"  Training class counts: {np.bincount(y_train)}")
        return X_train_scaled, X_val_scaled, X_test_scaled, y_train, y_val, y_test
    
    def train_mlp_with_epochs(self, X_train, y_train, X_val, y_val, 
                               max_epochs=200, 
                               early_stopping_rounds=20,
                               hidden_layers=(100, 50, 25),
                               learning_rate_init=0.001):
        """
        Train MLP with epoch-based training
        Tracks loss and accuracy over epochs
        """
        print("\n" + "="*60)
        print("MLP NEURAL NETWORK TRAINING")
        print("="*60)
        print(f"Architecture: Input -> {' -> '.join(map(str, hidden_layers))} -> Output")
        print(f"Max Epochs: {max_epochs}")
        print(f"Early Stopping: {early_stopping_rounds} rounds")
        print(f"Learning Rate: {learning_rate_init}")
        print("="*60)
        
        # Initialize MLP
        mlp = MLPClassifier(
            hidden_layer_sizes=hidden_layers,
            activation='relu',
            solver='adam',
            learning_rate_init=learning_rate_init,
            max_iter=1,  # Train one epoch at a time
            warm_start=True,  # Continue from previous fit
            random_state=42,
            early_stopping=False,  # We'll implement our own
            shuffle=True,
            verbose=False
        )
        
        best_val_loss = float('inf')
        best_val_accuracy = 0
        patience_counter = 0
        
        print("\nStarting training...")
        
        for epoch in range(max_epochs):
            # Train for one epoch
            mlp.fit(X_train, y_train)
            
            # Predictions
            y_train_pred = mlp.predict(X_train)
            y_val_pred = mlp.predict(X_val)
            
            # Get probabilities for loss calculation
            y_train_proba = mlp.predict_proba(X_train)
            y_val_proba = mlp.predict_proba(X_val)
            
            # Calculate accuracy
            train_acc = accuracy_score(y_train, y_train_pred)
            val_acc = accuracy_score(y_val, y_val_pred)
            
            # Calculate loss (log loss / cross-entropy)
            train_loss = log_loss(y_train, y_train_proba)
            val_loss = log_loss(y_val, y_val_proba)
            
            # Store history
            self.history['train_accuracy'].append(train_acc)
            self.history['val_accuracy'].append(val_acc)
            self.history['train_loss'].append(train_loss)
            self.history['val_loss'].append(val_loss)
            
            # Check for improvement
            if val_loss < best_val_loss:
                best_val_loss = val_loss
                best_val_accuracy = val_acc
                self.best_model = deepcopy(mlp)
                self.history['best_epoch'] = epoch + 1
                patience_counter = 0
            else:
                patience_counter += 1
            
            # Print every 10 epochs
            if (epoch + 1) % 10 == 0:
                print(f"Epoch {epoch+1}/{max_epochs} - "
                      f"Train Loss: {train_loss:.4f}, Val Loss: {val_loss:.4f}, "
                      f"Train Acc: {train_acc:.4f}, Val Acc: {val_acc:.4f}")
            
            # Early stopping
            if patience_counter >= early_stopping_rounds:
                print(f"\nEarly stopping triggered at epoch {epoch+1}")
                self.history['epochs_completed'] = epoch + 1
                break
        else:
            self.history['epochs_completed'] = max_epochs
        
        print(f"\nTraining completed!")
        print(f"Total epochs: {self.history['epochs_completed']}")
        print(f"Best Validation Loss: {best_val_loss:.4f}")
        print(f"Best Validation Accuracy: {best_val_accuracy:.4f}")
        
        return self.best_model
    
    def save_model(self, model_path='mlp_model.pkl', scaler_path='mlp_scaler.pkl'):
        """
        Save the trained model and scaler
        """
        if self.best_model is None:
            print("Warning: No trained model to save!")
            return
        
        try:
            # Save model
            joblib.dump(self.best_model, model_path)
            print(f"\nModel saved to: {model_path}")
            
            # Save scaler
            joblib.dump(self.scaler, scaler_path)
            print(f"Scaler saved to: {scaler_path}")
            
        except Exception as e:
            print(f"Error saving model: {e}")
    
    def load_model(self, model_path='mlp_model.pkl', scaler_path='mlp_scaler.pkl'):
        """
        Load a previously trained model and scaler
        """
        try:
            self.best_model = joblib.load(model_path)
            print(f"Model loaded from: {model_path}")
            
            self.scaler = joblib.load(scaler_path)
            print(f"Scaler loaded from: {scaler_path}")
            
        except Exception as e:
            print(f"Error loading model: {e}")
    
    def evaluate_test_set(self, X_test, y_test):
        """
        Final evaluation on test set
        """
        print("\n" + "="*60)
        print("TEST SET EVALUATION")
        print("="*60)
        
        # Predictions
        y_pred = self.best_model.predict(X_test)
        y_pred_proba = self.best_model.predict_proba(X_test)
        
        # Calculate metrics
        test_accuracy = accuracy_score(y_test, y_pred)
        test_loss = log_loss(y_test, y_pred_proba)
        precision = precision_score(y_test, y_pred, average='weighted')
        recall = recall_score(y_test, y_pred, average='weighted')
        f1 = f1_score(y_test, y_pred, average='weighted')
        
        self.history['test_accuracy'] = test_accuracy
        
        print(f"\nTest Accuracy: {test_accuracy:.4f}")
        print(f"Test Loss: {test_loss:.4f}")
        print(f"Precision: {precision:.4f}")
        print(f"Recall: {recall:.4f}")
        print(f"F1-Score: {f1:.4f}")
        
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))
        
        # Confusion Matrix
        cm = confusion_matrix(y_test, y_pred)
        print("\nConfusion Matrix:")
        print(cm)
        
        return y_pred, y_pred_proba
    
    def save_results(self, X_val, y_val, X_test, y_test):
        results = {'split_counts': self.split_counts, 'best_epoch': self.history['best_epoch'],
                   'epochs_completed': self.history['epochs_completed']}
        for name, X, y in [('validation', X_val, y_val), ('test', X_test, y_test)]:
            pred = self.best_model.predict(X)
            proba = self.best_model.predict_proba(X)
            results[name] = {
                'accuracy': accuracy_score(y, pred),
                'precision_weighted': precision_score(y, pred, average='weighted', zero_division=0),
                'recall_weighted': recall_score(y, pred, average='weighted', zero_division=0),
                'f1_weighted': f1_score(y, pred, average='weighted', zero_division=0),
                'f1_macro': f1_score(y, pred, average='macro', zero_division=0),
                'log_loss': log_loss(y, proba, labels=self.best_model.classes_),
                'classification_report': classification_report(y, pred, output_dict=True, zero_division=0),
            }
            pd.DataFrame(confusion_matrix(y, pred, labels=self.best_model.classes_),
                         index=self.best_model.classes_, columns=self.best_model.classes_).to_csv(
                             BASE_DIR / f'mlp_{name}_confusion_matrix.csv', index_label='true_label')
        (BASE_DIR / 'mlp_results.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
        (BASE_DIR / 'mlp_history.json').write_text(json.dumps(self.history, indent=2), encoding='utf-8')
        print(f"Results saved to: {BASE_DIR / 'mlp_results.json'}")

    def plot_results(self):
        """
        Visualize training results
        """
        fig, axes = plt.subplots(1, 2, figsize=(15, 5))
        
        epochs = range(1, len(self.history['train_accuracy']) + 1)
        
        # Plot accuracy
        axes[0].plot(epochs, self.history['train_accuracy'], label='Train Accuracy', marker='o', linewidth=2)
        axes[0].plot(epochs, self.history['val_accuracy'], label='Validation Accuracy', marker='s', linewidth=2)
        axes[0].set_xlabel('Epoch', fontsize=12)
        axes[0].set_ylabel('Accuracy', fontsize=12)
        axes[0].set_title('Training and Validation Accuracy', fontsize=14, fontweight='bold')
        axes[0].legend(fontsize=10)
        axes[0].grid(True, alpha=0.3)
        
        # Plot loss
        axes[1].plot(epochs, self.history['train_loss'], label='Train Loss', marker='o', linewidth=2)
        axes[1].plot(epochs, self.history['val_loss'], label='Validation Loss', marker='s', linewidth=2)
        axes[1].set_xlabel('Epoch', fontsize=12)
        axes[1].set_ylabel('Loss (Log Loss)', fontsize=12)
        axes[1].set_title('Training and Validation Loss', fontsize=14, fontweight='bold')
        axes[1].legend(fontsize=10)
        axes[1].grid(True, alpha=0.3)
        
        plt.tight_layout()
        plt.savefig(BASE_DIR / 'mlp_training_history.png', dpi=300, bbox_inches='tight')
        print("\nTraining history plot saved as 'mlp_training_history.png'")
        plt.close()
    
    def plot_confusion_matrices(self, X_val, y_val, X_test, y_test):
        """
        Plot confusion matrices for validation and test sets
        """
        # Predictions
        y_val_pred = self.best_model.predict(X_val)
        y_test_pred = self.best_model.predict(X_test)
        
        # Confusion matrices
        cm_val = confusion_matrix(y_val, y_val_pred)
        cm_test = confusion_matrix(y_test, y_test_pred)
        
        # Plot
        fig, axes = plt.subplots(1, 2, figsize=(16, 6))
        
        # Validation confusion matrix
        sns.heatmap(cm_val, annot=True, fmt='d', cmap='Blues', ax=axes[0], cbar_kws={'label': 'Count'})
        axes[0].set_title('Confusion Matrix (Validation Set)', fontsize=14, fontweight='bold')
        axes[0].set_ylabel('True Label', fontsize=12)
        axes[0].set_xlabel('Predicted Label', fontsize=12)
        
        # Test confusion matrix
        sns.heatmap(cm_test, annot=True, fmt='d', cmap='Blues', ax=axes[1], cbar_kws={'label': 'Count'})
        axes[1].set_title('Confusion Matrix (Independent Test Set)', fontsize=14, fontweight='bold')
        axes[1].set_ylabel('True Label', fontsize=12)
        axes[1].set_xlabel('Predicted Label', fontsize=12)
        
        plt.tight_layout()
        plt.savefig(BASE_DIR / 'mlp_confusion_matrices.png', dpi=300, bbox_inches='tight')
        print("Confusion matrices saved as 'mlp_confusion_matrices.png'")
        plt.close()


def main():
    """
    Main execution function
    """
    print("="*60)
    print("MLP (MULTI-LAYER PERCEPTRON) MODEL")
    print("Neural Network for Predictive Maintenance")
    print("="*60)
    
    # Initialize model
    mlp_model = MLPModel()
    
    # Load actual data
    print("\n1. Loading Predictive Maintenance Data...")
    X_train_full, y_train_full, X_test, y_test = mlp_model.load_actual_data()
    
    # Prepare data with existing test set
    print("\n2. Preparing Data (Train/Validation/Test Split)...")
    X_train, X_val, X_test_scaled, y_train, y_val, y_test = mlp_model.prepare_data_with_existing_test(
        X_train_full, y_train_full, X_test, y_test
    )
    
    # MLP Training with epochs
    print("\n3. Training MLP with Epoch-based Learning...")
    mlp = mlp_model.train_mlp_with_epochs(
        X_train, y_train, X_val, y_val,
        max_epochs=200,  # Can adjust
        early_stopping_rounds=20,
        hidden_layers=(100, 50, 25),  # 3 hidden layers
        learning_rate_init=0.001
    )
    
    # Test set evaluation
    print("\n4. Final Test Set Evaluation...")
    y_pred, y_pred_proba = mlp_model.evaluate_test_set(X_test_scaled, y_test)
    
    # Visualizations
    print("\n5. Creating Visualizations...")
    mlp_model.plot_results()
    mlp_model.plot_confusion_matrices(X_val, y_val, X_test_scaled, y_test)
    
    # Save model and scaler
    print("\n6. Saving Model and Scaler...")
    mlp_model.save_model(BASE_DIR / 'mlp_model.pkl', BASE_DIR / 'mlp_scaler.pkl')
    mlp_model.save_results(X_val, y_val, X_test_scaled, y_test)
    
    # Summary
    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)
    print(f"Network Architecture: {mlp.hidden_layer_sizes}")
    print(f"Total Epochs Trained: {mlp_model.history['epochs_completed']}")
    print(f"Best Validation Accuracy: {max(mlp_model.history['val_accuracy']):.4f}")
    print(f"Minimum Validation Loss: {min(mlp_model.history['val_loss']):.4f}")
    print(f"Final Test Accuracy: {mlp_model.history['test_accuracy']:.4f}")
    print("="*60)


if __name__ == "__main__":
    main()
