"""
Visualization Module

This module generates plots and visualizations for stylometric analysis results.

Functions:
    plot_pca: Create PCA scatter plots (2D and 3D)
    plot_dendrogram: Generate hierarchical clustering dendrograms
    plot_confusion_matrix: Visualize classification accuracy
    plot_feature_importance: Show most discriminating features
    create_author_comparison: Compare authors across multiple features
    generate_interactive_plots: Create interactive visualizations
    save_all_plots: Generate complete set of publication-ready figures
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict, List, Tuple, Optional, Any
import logging
from pathlib import Path

# Additional plotting libraries
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import plotly.offline as pyo

# Scientific plotting
import scipy.cluster.hierarchy as hierarchy
from sklearn.metrics import confusion_matrix
from sklearn.decomposition import PCA

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Set style defaults
plt.style.use('default')
sns.set_palette("husl")
plt.rcParams['figure.figsize'] = (10, 8)
plt.rcParams['font.size'] = 12
plt.rcParams['axes.grid'] = True


def plot_pca(pca_data: np.ndarray,
            labels: List[str],
            pca_model: PCA,
            title: str = "PCA Analysis",
            save_path: Optional[str] = None,
            dimensions: int = 2) -> plt.Figure:
    """
    Create PCA scatter plot.
    
    Args:
        pca_data: Transformed PCA data
        labels: Author/category labels for each point
        pca_model: Fitted PCA model for variance info
        title: Plot title
        save_path: Path to save figure
        dimensions: 2 or 3 for plot dimensions
        
    Returns:
        Matplotlib figure object
    """
    logger.info(f"Creating {dimensions}D PCA plot")
    
    if dimensions == 2:
        fig, ax = plt.subplots(figsize=(12, 8))
        
        # Create scatter plot
        unique_labels = sorted(set(labels))
        colors = plt.cm.Set3(np.linspace(0, 1, len(unique_labels)))
        
        for i, label in enumerate(unique_labels):
            mask = np.array(labels) == label
            ax.scatter(pca_data[mask, 0], pca_data[mask, 1], 
                      c=[colors[i]], label=label, alpha=0.7, s=60)
        
        # Add labels and legend
        var_explained = pca_model.explained_variance_ratio_
        ax.set_xlabel(f'PC1 ({var_explained[0]:.1%} variance)')
        ax.set_ylabel(f'PC2 ({var_explained[1]:.1%} variance)')
        ax.set_title(title)
        ax.legend(bbox_to_anchor=(1.05, 1), loc='upper left')
        ax.grid(True, alpha=0.3)
        
    elif dimensions == 3:
        fig = plt.figure(figsize=(12, 8))
        ax = fig.add_subplot(111, projection='3d')
        
        unique_labels = sorted(set(labels))
        colors = plt.cm.Set3(np.linspace(0, 1, len(unique_labels)))
        
        for i, label in enumerate(unique_labels):
            mask = np.array(labels) == label
            ax.scatter(pca_data[mask, 0], pca_data[mask, 1], pca_data[mask, 2],
                      c=[colors[i]], label=label, alpha=0.7, s=60)
        
        var_explained = pca_model.explained_variance_ratio_
        ax.set_xlabel(f'PC1 ({var_explained[0]:.1%})')
        ax.set_ylabel(f'PC2 ({var_explained[1]:.1%})')
        ax.set_zlabel(f'PC3 ({var_explained[2]:.1%})')
        ax.set_title(title)
        ax.legend()
        
    else:
        raise ValueError("Dimensions must be 2 or 3")
    
    plt.tight_layout()
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
        logger.info(f"PCA plot saved to: {save_path}")
    
    return fig


def plot_dendrogram(linkage_matrix: np.ndarray,
                   labels: List[str],
                   title: str = "Hierarchical Clustering",
                   save_path: Optional[str] = None,
                   figsize: Tuple[int, int] = (15, 10)) -> plt.Figure:
    """
    Create hierarchical clustering dendrogram.
    
    Args:
        linkage_matrix: Linkage matrix from hierarchical clustering
        labels: Labels for each sample
        title: Plot title
        save_path: Path to save figure
        figsize: Figure size
        
    Returns:
        Matplotlib figure object
    """
    logger.info("Creating dendrogram")
    
    fig, ax = plt.subplots(figsize=figsize)
    
    # Create dendrogram
    dendrogram = hierarchy.dendrogram(
        linkage_matrix,
        labels=labels,
        ax=ax,
        orientation='top',
        distance_sort='descending',
        show_leaf_counts=True
    )
    
    ax.set_title(title, fontsize=16)
    ax.set_xlabel('Samples', fontsize=12)
    ax.set_ylabel('Distance', fontsize=12)
    
    # Rotate labels for better readability
    plt.xticks(rotation=45, ha='right')
    plt.tight_layout()
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
        logger.info(f"Dendrogram saved to: {save_path}")
    
    return fig


def plot_confusion_matrix(y_true: np.ndarray,
                         y_pred: np.ndarray,
                         class_names: List[str],
                         title: str = "Confusion Matrix",
                         save_path: Optional[str] = None,
                         normalize: bool = True) -> plt.Figure:
    """
    Create confusion matrix heatmap.
    
    Args:
        y_true: True labels
        y_pred: Predicted labels
        class_names: Names of classes
        title: Plot title
        save_path: Path to save figure
        normalize: Whether to normalize values
        
    Returns:
        Matplotlib figure object
    """
    logger.info("Creating confusion matrix")
    
    # Calculate confusion matrix
    cm = confusion_matrix(y_true, y_pred, labels=class_names)
    
    if normalize:
        cm = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis]
        fmt = '.2f'
    else:
        fmt = 'd'
    
    # Create heatmap
    fig, ax = plt.subplots(figsize=(10, 8))
    
    sns.heatmap(cm, annot=True, fmt=fmt, cmap='Blues',
                xticklabels=class_names, yticklabels=class_names,
                ax=ax)
    
    ax.set_title(title, fontsize=16)
    ax.set_xlabel('Predicted Label', fontsize=12)
    ax.set_ylabel('True Label', fontsize=12)
    
    plt.tight_layout()
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
        logger.info(f"Confusion matrix saved to: {save_path}")
    
    return fig


def plot_feature_importance(importance_results: Dict[str, pd.DataFrame],
                          title: str = "Feature Importance",
                          save_path: Optional[str] = None,
                          top_k: int = 15) -> plt.Figure:
    """
    Plot feature importance across multiple models.
    
    Args:
        importance_results: Dictionary of model name to importance DataFrame
        title: Plot title
        save_path: Path to save figure
        top_k: Number of top features to show
        
    Returns:
        Matplotlib figure object
    """
    logger.info("Creating feature importance plot")
    
    n_models = len(importance_results)
    
    if n_models == 1:
        fig, ax = plt.subplots(figsize=(10, 8))
        axes = [ax]
    else:
        fig, axes = plt.subplots(2, (n_models + 1) // 2, figsize=(15, 10))
        if n_models == 2:
            axes = axes.flatten()
        elif n_models == 3:
            axes = axes.flatten()[:3]
    
    for i, (model_name, importance_df) in enumerate(importance_results.items()):
        ax = axes[i] if n_models > 1 else axes[0]
        
        # Get top features
        top_features = importance_df.head(top_k)
        
        # Create horizontal bar plot
        y_pos = np.arange(len(top_features))
        ax.barh(y_pos, top_features['importance'], alpha=0.8)
        ax.set_yticks(y_pos)
        ax.set_yticklabels(top_features['feature'])
        ax.invert_yaxis()
        ax.set_xlabel('Importance')
        ax.set_title(f'{model_name}')
        ax.grid(True, alpha=0.3)
    
    # Hide unused subplots
    if n_models > 1:
        for j in range(i + 1, len(axes)):
            axes[j].set_visible(False)
    
    fig.suptitle(title, fontsize=16)
    plt.tight_layout()
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
        logger.info(f"Feature importance plot saved to: {save_path}")
    
    return fig


def create_author_comparison(features_df: pd.DataFrame,
                           features_to_compare: List[str],
                           author_column: str = 'author',
                           title: str = "Author Comparison",
                           save_path: Optional[str] = None) -> plt.Figure:
    """
    Create comparison plots across authors for selected features.
    
    Args:
        features_df: DataFrame containing features and author labels
        features_to_compare: List of feature names to compare
        author_column: Column containing author labels
        title: Plot title
        save_path: Path to save figure
        
    Returns:
        Matplotlib figure object
    """
    logger.info("Creating author comparison plot")
    
    n_features = len(features_to_compare)
    n_cols = min(3, n_features)
    n_rows = (n_features + n_cols - 1) // n_cols
    
    fig, axes = plt.subplots(n_rows, n_cols, figsize=(15, 5 * n_rows))
    
    if n_features == 1:
        axes = [axes]
    elif n_rows == 1:
        axes = axes.flatten()
    else:
        axes = axes.flatten()
    
    for i, feature in enumerate(features_to_compare):
        ax = axes[i]
        
        # Create box plot
        sns.boxplot(data=features_df, x=author_column, y=feature, ax=ax)
        ax.set_title(f'{feature}', fontsize=12)
        ax.tick_params(axis='x', rotation=45)
        ax.grid(True, alpha=0.3)
    
    # Hide unused subplots
    for j in range(i + 1, len(axes)):
        axes[j].set_visible(False)
    
    fig.suptitle(title, fontsize=16)
    plt.tight_layout()
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
        logger.info(f"Author comparison plot saved to: {save_path}")
    
    return fig


def plot_explained_variance(pca_model: PCA,
                          title: str = "PCA Explained Variance",
                          save_path: Optional[str] = None) -> plt.Figure:
    """
    Plot explained variance for PCA components.
    
    Args:
        pca_model: Fitted PCA model
        title: Plot title
        save_path: Path to save figure
        
    Returns:
        Matplotlib figure object
    """
    logger.info("Creating explained variance plot")
    
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 6))
    
    # Individual explained variance
    components = np.arange(1, len(pca_model.explained_variance_ratio_) + 1)
    ax1.bar(components, pca_model.explained_variance_ratio_)
    ax1.set_xlabel('Principal Component')
    ax1.set_ylabel('Explained Variance Ratio')
    ax1.set_title('Individual Explained Variance')
    ax1.grid(True, alpha=0.3)
    
    # Cumulative explained variance
    cumulative_var = np.cumsum(pca_model.explained_variance_ratio_)
    ax2.plot(components, cumulative_var, 'bo-')
    ax2.axhline(y=0.95, color='r', linestyle='--', label='95% variance')
    ax2.set_xlabel('Principal Component')
    ax2.set_ylabel('Cumulative Explained Variance')
    ax2.set_title('Cumulative Explained Variance')
    ax2.legend()
    ax2.grid(True, alpha=0.3)
    
    fig.suptitle(title, fontsize=16)
    plt.tight_layout()
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
        logger.info(f"Explained variance plot saved to: {save_path}")
    
    return fig


def create_interactive_pca(pca_data: np.ndarray,
                         labels: List[str],
                         chunk_ids: List[str],
                         pca_model: PCA,
                         title: str = "Interactive PCA Plot",
                         save_path: Optional[str] = None) -> go.Figure:
    """
    Create interactive PCA plot using Plotly.
    
    Args:
        pca_data: Transformed PCA data
        labels: Author/category labels
        chunk_ids: Chunk identifiers for hover info
        pca_model: Fitted PCA model
        title: Plot title
        save_path: Path to save HTML file
        
    Returns:
        Plotly figure object
    """
    logger.info("Creating interactive PCA plot")
    
    # Create DataFrame for easier handling
    df = pd.DataFrame({
        'PC1': pca_data[:, 0],
        'PC2': pca_data[:, 1],
        'PC3': pca_data[:, 2] if pca_data.shape[1] > 2 else np.zeros(len(pca_data)),
        'Author': labels,
        'Chunk_ID': chunk_ids
    })
    
    # Create 3D scatter plot
    fig = px.scatter_3d(df, x='PC1', y='PC2', z='PC3',
                       color='Author', hover_name='Chunk_ID',
                       title=title,
                       labels={
                           'PC1': f'PC1 ({pca_model.explained_variance_ratio_[0]:.1%})',
                           'PC2': f'PC2 ({pca_model.explained_variance_ratio_[1]:.1%})',
                           'PC3': f'PC3 ({pca_model.explained_variance_ratio_[2]:.1%})' if pca_data.shape[1] > 2 else 'PC3 (0%)'
                       })
    
    fig.update_traces(marker_size=5)
    fig.update_layout(
        width=800,
        height=600,
        font=dict(size=12)
    )
    
    if save_path:
        fig.write_html(save_path)
        logger.info(f"Interactive PCA plot saved to: {save_path}")
    
    return fig


def create_distance_heatmap(distance_matrix: np.ndarray,
                          labels: List[str],
                          title: str = "Distance Matrix",
                          save_path: Optional[str] = None) -> plt.Figure:
    """
    Create heatmap of distance matrix.
    
    Args:
        distance_matrix: Square distance matrix
        labels: Labels for samples
        title: Plot title
        save_path: Path to save figure
        
    Returns:
        Matplotlib figure object
    """
    logger.info("Creating distance heatmap")
    
    fig, ax = plt.subplots(figsize=(12, 10))
    
    # Create heatmap
    sns.heatmap(distance_matrix, 
               xticklabels=labels, yticklabels=labels,
               cmap='viridis', ax=ax, cbar_kws={'label': 'Distance'})
    
    ax.set_title(title, fontsize=16)
    plt.xticks(rotation=45, ha='right')
    plt.yticks(rotation=0)
    plt.tight_layout()
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
        logger.info(f"Distance heatmap saved to: {save_path}")
    
    return fig


def save_all_plots(results_dict: Dict[str, Any],
                  output_dir: str = 'outputs/visualizations') -> None:
    """
    Generate and save complete set of publication-ready figures.
    
    Args:
        results_dict: Dictionary containing all analysis results
        output_dir: Directory to save plots
    """
    logger.info("Generating complete set of visualizations")
    
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    # Extract data from results
    features_df = results_dict.get('features_df')
    pca_data = results_dict.get('pca_data')
    pca_model = results_dict.get('pca_model')
    linkage_matrix = results_dict.get('linkage_matrix')
    distance_matrix = results_dict.get('distance_matrix')
    classification_results = results_dict.get('classification_results')
    importance_results = results_dict.get('importance_results')
    
    if features_df is not None and pca_data is not None and pca_model is not None:
        # PCA plots
        labels = features_df['author'].tolist()
        
        plot_pca(pca_data, labels, pca_model, 
                title="PCA Analysis - Book of Mormon Stylometry",
                save_path=str(output_path / 'pca_2d.png'), dimensions=2)
        
        if pca_data.shape[1] >= 3:
            plot_pca(pca_data, labels, pca_model,
                    title="PCA Analysis - Book of Mormon Stylometry (3D)",
                    save_path=str(output_path / 'pca_3d.png'), dimensions=3)
        
        # Explained variance
        plot_explained_variance(pca_model,
                              save_path=str(output_path / 'explained_variance.png'))
        
        # Interactive PCA
        chunk_ids = features_df.get('chunk_id', [f'chunk_{i}' for i in range(len(features_df))]).tolist()
        create_interactive_pca(pca_data, labels, chunk_ids, pca_model,
                             save_path=str(output_path / 'interactive_pca.html'))
    
    # Dendrogram
    if linkage_matrix is not None and features_df is not None:
        labels = [f"{row['author']}_{row.get('chunk_id', i)}" for i, (_, row) in enumerate(features_df.iterrows())]
        plot_dendrogram(linkage_matrix, labels,
                       title="Hierarchical Clustering - Stylometric Analysis",
                       save_path=str(output_path / 'dendrogram.png'))
    
    # Distance heatmap
    if distance_matrix is not None and features_df is not None:
        labels = [f"{row['author']}_{i}" for i, (_, row) in enumerate(features_df.iterrows())]
        create_distance_heatmap(distance_matrix, labels,
                              title="Burrows' Delta Distance Matrix",
                              save_path=str(output_path / 'distance_heatmap.png'))
    
    # Classification results
    if classification_results is not None:
        for model_name, results in classification_results['scores'].items():
            if 'predictions' in results:
                y_true = classification_results['y_test']
                y_pred = results['predictions']
                class_names = sorted(set(y_true))
                
                plot_confusion_matrix(y_true, y_pred, class_names,
                                    title=f"Confusion Matrix - {model_name}",
                                    save_path=str(output_path / f'confusion_matrix_{model_name.replace(" ", "_").lower()}.png'))
    
    # Feature importance
    if importance_results is not None:
        plot_feature_importance(importance_results,
                              title="Feature Importance Analysis",
                              save_path=str(output_path / 'feature_importance.png'))
    
    # Author comparison
    if features_df is not None:
        # Select interesting features for comparison
        comparison_features = ['type_token_ratio', 'avg_word_length', 'noun_freq', 'verb_freq']
        available_features = [f for f in comparison_features if f in features_df.columns]
        
        if available_features:
            create_author_comparison(features_df, available_features,
                                   title="Author Stylistic Comparison",
                                   save_path=str(output_path / 'author_comparison.png'))
    
    logger.info(f"All visualizations saved to: {output_dir}")


if __name__ == "__main__":
    # Example usage would go here
    logger.info("Visualization module loaded successfully")
    print("Available functions:")
    print("- plot_pca")
    print("- plot_dendrogram")
    print("- plot_confusion_matrix")
    print("- plot_feature_importance")
    print("- create_author_comparison")
    print("- create_interactive_pca")
    print("- save_all_plots")
