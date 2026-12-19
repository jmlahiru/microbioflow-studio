import { ProtocolSchema } from '../types/diagram';

export const PROTOCOL_TEMPLATES: Record<string, ProtocolSchema> = {
  growth_curve: {
    id: 'growth_curve',
    title: 'Bacterial Recombinant Protein Induction & Growth Kinetics',
    figureCaption: 'Schematic workflow for recombinant protein expression in E. coli BL21(DE3) with IPTG induction vs uninduced mock control.',
    theme: 'nature-blue',
    arrowStyle: 'smooth',
    steps: [
      {
        id: 'gc-1',
        stepNum: '1',
        title: 'Starter Culture Inoculation',
        subtitle: 'Pick isolated colony from fresh transformation plate',
        icon: 'petri-streak',
        x: 60,
        y: 90,
        conditions: [
          { id: 'c1', label: 'Medium', value: '5 mL LB Broth' },
          { id: 'c2', label: 'Selection', value: 'Ampicillin (100 µg/mL)' },
          { id: 'c3', label: 'Incubation', value: '37 °C, 220 rpm, 16 h' }
        ],
        next: ['gc-2']
      },
      {
        id: 'gc-2',
        stepNum: '2',
        title: 'Subculture & OD₆₀₀ Kinetic Monitoring',
        subtitle: '1:100 back-dilution into 50 mL expression flask',
        icon: 'spectrophotometer',
        x: 375,
        y: 211,
        conditions: [
          { id: 'c4', label: 'Target OD₆₀₀', value: '0.6 - 0.8 (Mid-log phase)' },
          { id: 'c5', label: 'Wavelength', value: 'λ = 600 nm' },
          { id: 'c6', label: 'Condition', value: '37 °C, shaking @ 220 rpm' }
        ],
        next: ['gc-3a', 'gc-3b']
      },
      {
        id: 'gc-3a',
        stepNum: '3A',
        branchLabel: '+ IPTG Induction',
        title: 'Target Protein Induction',
        subtitle: 'Add lac operon allolactose analog',
        icon: 'micropipette',
        x: 690,
        y: 90,
        conditions: [
          { id: 'c7', label: 'Inducer', value: '0.5 mM IPTG' },
          { id: 'c8', label: 'Expression', value: '25 °C, 4 h, 180 rpm' }
        ],
        next: ['gc-4a']
      },
      {
        id: 'gc-3b',
        stepNum: '3B',
        branchLabel: 'Mock (-) Control',
        title: 'Uninduced Baseline Control',
        subtitle: 'Add equivalent sterile dH₂O vehicle',
        icon: 'liquid-culture',
        x: 690,
        y: 333,
        conditions: [
          { id: 'c9', label: 'Inducer', value: 'None (Sterile Vehicle)' },
          { id: 'c10', label: 'Expression', value: '25 °C, 4 h, 180 rpm' }
        ],
        next: ['gc-4b']
      },
      {
        id: 'gc-4a',
        stepNum: '4A',
        title: 'Induced Harvest & Lysis',
        subtitle: 'Pellet biomass for SDS-PAGE & Western blot',
        icon: 'centrifuge',
        x: 1005,
        y: 90,
        conditions: [
          { id: 'c11', label: 'Centrifugation', value: '12,000 × g, 5 min, 4 °C' },
          { id: 'c12', label: 'Storage', value: 'Pellet @ -80 °C' }
        ],
        next: []
      },
      {
        id: 'gc-4b',
        stepNum: '4B',
        title: 'Control Biomass Harvest',
        subtitle: 'Pellet uninduced baseline comparison',
        icon: 'centrifuge',
        x: 1005,
        y: 333,
        conditions: [
          { id: 'c13', label: 'Centrifugation', value: '12,000 × g, 5 min, 4 °C' },
          { id: 'c14', label: 'Storage', value: 'Pellet @ -80 °C' }
        ],
        next: []
      }
    ]
  },

  antibiotic_susceptibility: {
    id: 'antibiotic_susceptibility',
    title: 'Kirby-Bauer Antimicrobial Susceptibility Testing (AST)',
    figureCaption: 'Standardized agar disk diffusion protocol adhering to CLSI guidelines for testing pathogen resistance profiles.',
    theme: 'asm-emerald',
    arrowStyle: 'smooth',
    steps: [
      {
        id: 'ast-1',
        stepNum: '1',
        title: 'Inoculum McFarland Standardization',
        subtitle: 'Prepare 0.5 McFarland bacterial suspension in sterile saline',
        icon: 'spectrophotometer',
        x: 60,
        y: 200,
        conditions: [
          { id: 'a1', label: 'Density', value: '0.5 McFarland (~1.5 × 10⁸ CFU/mL)' },
          { id: 'a2', label: 'Absorbance', value: 'A₆₂₅ = 0.08 - 0.13' }
        ],
        next: ['ast-2']
      },
      {
        id: 'ast-2',
        stepNum: '2',
        title: 'Confluent Lawn Inoculation',
        subtitle: 'Swab across Mueller-Hinton agar in 3 directions',
        icon: 'petri-colonies',
        x: 400,
        y: 200,
        conditions: [
          { id: 'a3', label: 'Agar Medium', value: 'Mueller-Hinton Agar (pH 7.2 - 7.4)' },
          { id: 'a4', label: 'Depth', value: '4.0 mm ± 0.5 mm' }
        ],
        next: ['ast-3a', 'ast-3b']
      },
      {
        id: 'ast-3a',
        stepNum: '3A',
        branchLabel: 'Standard Antibiotics',
        title: 'Commercial Antimicrobial Discs',
        subtitle: 'Dispense calibrated antibiotic discs (Ampicillin, Ciprofloxacin)',
        icon: 'antibiotic-disc',
        x: 750,
        y: 100,
        conditions: [
          { id: 'a5', label: 'Discs', value: 'AMP (10 µg), CIP (5 µg)' },
          { id: 'a6', label: 'Spacing', value: '≥ 24 mm center-to-center' }
        ],
        next: ['ast-4a']
      },
      {
        id: 'ast-3b',
        stepNum: '3B',
        branchLabel: 'Novel Phytochemicals',
        title: 'Plant Extract Screen',
        subtitle: 'Impregnate sterile paper discs with crude fraction',
        icon: 'micropipette',
        x: 750,
        y: 340,
        conditions: [
          { id: 'a7', label: 'Dosage', value: '50 µg/disc' },
          { id: 'a8', label: 'Vehicle Control', value: '10% DMSO' }
        ],
        next: ['ast-4b']
      },
      {
        id: 'ast-4a',
        stepNum: '4A',
        title: 'Zone of Inhibition (ZOI) Readout',
        subtitle: 'Measure clearing halos with digital vernier caliper',
        icon: 'petri-streak',
        x: 1100,
        y: 100,
        conditions: [
          { id: 'a9', label: 'Incubation', value: '35 °C ± 2 °C, 16 - 18 h' },
          { id: 'a10', label: 'Breakpoints', value: 'CLSI M100 Interpretive Criteria' }
        ],
        next: []
      },
      {
        id: 'ast-4b',
        stepNum: '4B',
        title: 'Novel Bioactivity Evaluation',
        subtitle: 'Determine active inhibition vs resistant bacterial growth',
        icon: 'petri-colonies',
        x: 1100,
        y: 340,
        conditions: [
          { id: 'a11', label: 'Incubation', value: '35 °C ± 2 °C, 18 h' },
          { id: 'a12', label: 'Criterion', value: 'Halo diameter > 10 mm' }
        ],
        next: []
      }
    ]
  },

  plasmid_miniprep: {
    id: 'plasmid_miniprep',
    title: 'Plasmid DNA Alkaline Lysis & NanoDrop QC',
    figureCaption: 'Rapid silica spin-column extraction of high-copy plasmid DNA from E. coli overnight cultures.',
    theme: 'vibrant-purple',
    arrowStyle: 'smooth',
    steps: [
      {
        id: 'p1',
        stepNum: '1',
        title: 'Cell Harvest',
        subtitle: 'Centrifuge overnight saturated broth culture',
        icon: 'centrifuge',
        x: 60,
        y: 200,
        conditions: [
          { id: 'pm1', label: 'Speed', value: '11,000 × g, 2 min' },
          { id: 'pm2', label: 'Volume', value: '3.0 mL broth' }
        ],
        next: ['p2']
      },
      {
        id: 'p2',
        stepNum: '2',
        title: 'Alkaline Lysis & Neutralization',
        subtitle: 'Resuspend in Buffer P1, lyse with SDS/NaOH P2, neutralize with P3',
        icon: 'microcentrifuge-tube',
        x: 390,
        y: 200,
        conditions: [
          { id: 'pm3', label: 'Lysis Window', value: '≤ 4 min (prevent irreversible denaturation)' },
          { id: 'pm4', label: 'Inversion', value: '6 gentle tube inversions' }
        ],
        next: ['p3']
      },
      {
        id: 'p3',
        stepNum: '3',
        title: 'Silica Spin-Column Purification',
        subtitle: 'Bind plasmid DNA, wash salts with PE buffer, dry matrix',
        icon: 'centrifuge',
        x: 730,
        y: 200,
        conditions: [
          { id: 'pm5', label: 'Centrifugation', value: '13,000 × g, 1 min' },
          { id: 'pm6', label: 'Wash Buffer', value: 'PE Ethanol Wash' }
        ],
        next: ['p4']
      },
      {
        id: 'p4',
        stepNum: '4',
        title: 'NanoDrop Quantification & Quality Control',
        subtitle: 'Determine yield (ng/µL) and A260/A280 purity ratio',
        icon: 'nanodrop',
        x: 1060,
        y: 200,
        conditions: [
          { id: 'pm7', label: 'A260/A280 Target', value: '1.80 - 1.90 (Pure DNA)' },
          { id: 'pm8', label: 'Sample Volume', value: '1.5 µL pedestal aliquot' }
        ],
        next: []
      }
    ]
  },

  phage_plaque: {
    id: 'phage_plaque',
    title: 'Bacteriophage Plaque Assay & PFU Titration',
    figureCaption: 'Double-agar overlay method for enumerating viable viral particles and determining phage titer.',
    theme: 'cell-slate',
    arrowStyle: 'smooth',
    steps: [
      {
        id: 'ph1',
        stepNum: '1',
        title: 'Phage Serial 10-Fold Dilutions',
        subtitle: 'Prepare 10⁻¹ to 10⁻⁸ viral dilutions in phage buffer',
        icon: 'microcentrifuge-tube',
        x: 60,
        y: 200,
        conditions: [
          { id: 'pp1', label: 'Buffer', value: 'SM Buffer (pH 7.5)' },
          { id: 'pp2', label: 'Aliquot', value: '100 µL into 900 µL' }
        ],
        next: ['ph2']
      },
      {
        id: 'ph2',
        stepNum: '2',
        title: 'Host Bacteria Co-Incubation',
        subtitle: 'Mix phage dilutions with mid-log host E. coli cells',
        icon: 'bacillus',
        x: 400,
        y: 200,
        conditions: [
          { id: 'pp3', label: 'Host Phase', value: 'OD₆₀₀ = 0.5 (Log phase)' },
          { id: 'pp4', label: 'Adsorption', value: '37 °C for 15 min' }
        ],
        next: ['ph3']
      },
      {
        id: 'ph3',
        stepNum: '3',
        title: 'Soft Agar Overlay Pouring',
        subtitle: 'Mix infected cells into molten 0.7% top agar and overlay onto basal plate',
        icon: 'liquid-culture',
        x: 740,
        y: 200,
        conditions: [
          { id: 'pp5', label: 'Agar Consistency', value: '0.7% Soft Agar' },
          { id: 'pp6', label: 'Pour Temp', value: '47 °C (prevent host kill)' }
        ],
        next: ['ph4']
      },
      {
        id: 'ph4',
        stepNum: '4',
        title: 'Plaque Enumeration & PFU Calculation',
        subtitle: 'Count clear lysis plaques and compute PFU/mL',
        icon: 'petri-colonies',
        x: 1080,
        y: 200,
        conditions: [
          { id: 'pp7', label: 'Incubation', value: '37 °C, 18 h (Inverted)' },
          { id: 'pp8', label: 'Counting Window', value: '30 - 300 Plaques/Plate' }
        ],
        next: []
      }
    ]
  },

  gram_staining: {
    id: 'gram_staining',
    title: 'Gram Staining Differential Cytological Workflow',
    figureCaption: 'Differential staining schematic discriminating Gram-positive peptidoglycan from Gram-negative outer membrane.',
    theme: 'crisp-monochrome',
    arrowStyle: 'smooth',
    steps: [
      {
        id: 'gs-1',
        stepNum: '1',
        title: 'Smear Preparation & Heat Fixation',
        subtitle: 'Emulsify colony in water droplet and pass slide through Bunsen flame',
        icon: 'inoculating-loop',
        x: 60,
        y: 200,
        conditions: [
          { id: 'g1', label: 'Substrate', value: 'Clean Glass Slide' },
          { id: 'g2', label: 'Fixation', value: '3 rapid passes over flame' }
        ],
        next: ['gs-2']
      },
      {
        id: 'gs-2',
        stepNum: '2',
        title: 'Primary Stain & Mordant',
        subtitle: 'Flood smear with Crystal Violet, wash, then apply Gram Iodine',
        icon: 'gram-stain',
        x: 400,
        y: 200,
        conditions: [
          { id: 'g3', label: 'Crystal Violet', value: '1 min incubation' },
          { id: 'g4', label: 'Gram Iodine', value: '1 min (forms CV-I complex)' }
        ],
        next: ['gs-3']
      },
      {
        id: 'gs-3',
        stepNum: '3',
        title: 'Ethanol Decolorization',
        subtitle: 'Critical discrimination step: rinse with 95% ethanol until runoff is clear',
        icon: 'micropipette',
        x: 740,
        y: 200,
        conditions: [
          { id: 'g5', label: 'Reagent', value: '95% Ethanol' },
          { id: 'g6', label: 'Timing', value: '10 - 15 seconds (do not over-decolorize)' }
        ],
        next: ['gs-4a', 'gs-4b']
      },
      {
        id: 'gs-4a',
        stepNum: '4A',
        branchLabel: 'Thick Peptidoglycan',
        title: 'Gram-Positive Result',
        subtitle: 'Retains crystal violet complex, appears purple under oil immersion',
        icon: 'cocci',
        x: 1090,
        y: 100,
        conditions: [
          { id: 'g7', label: 'Appearance', value: 'Deep Purple / Violet' },
          { id: 'g8', label: 'Example', value: 'Staphylococcus aureus' }
        ],
        next: []
      },
      {
        id: 'gs-4b',
        stepNum: '4B',
        branchLabel: 'Thin Cell Wall + OM',
        title: 'Gram-Negative Result',
        subtitle: 'Counterstained with Safranin, appears pink/red under oil immersion',
        icon: 'bacillus',
        x: 1090,
        y: 330,
        conditions: [
          { id: 'g9', label: 'Appearance', value: 'Pink / Red' },
          { id: 'g10', label: 'Example', value: 'Escherichia coli' }
        ],
        next: []
      }
    ]
  }
};
