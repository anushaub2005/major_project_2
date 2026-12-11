"""
RadiaSense - Vision Transformer (ViT) Architecture
Supports ViT-B/16 for advanced medical imaging classification.
Provides attention-based feature representations for chest X-ray and MRI analysis.
"""

import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image

class MedicalVisionTransformer(nn.Module):
    def __init__(self, num_classes: int = 8, pretrained: bool = True):
        super(MedicalVisionTransformer, self).__init__()
        weights = models.ViT_B_16_Weights.DEFAULT if pretrained else None
        self.vit = models.vit_b_16(weights=weights)
        in_features = self.vit.heads.head.in_features
        self.vit.heads.head = nn.Sequential(
            nn.Dropout(0.2),
            nn.Linear(in_features, num_classes)
        )
        self.target_layer = self.vit.encoder.layers[-1].ln_1

    def forward(self, x):
        return self.vit(x)

    def get_target_layer(self):
        return self.target_layer
