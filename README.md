# MicroBioFlow Studio

MicroBioFlow Studio is a browser-based editor for illustrated microbiology workflow diagrams. It supports branching step cards, a bundled lab icon library, named browser workspaces, and PNG, JPEG, and editable JSON downloads.

- [Open the editor](https://lahirukavinda.com/tools/microbioflow/app/)
- [User guide](docs/microbioflow-user-guide.pdf)
- [Technical report](docs/microbioflow-technical-report.pdf)
- [Archived software release and DOI](https://doi.org/10.5281/zenodo.25127532)

## Build locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` for the static production bundle in `dist/`. The editor uses browser storage and does not need an API key to open, edit, or export a project.

## Artwork

The bundled art includes work developed with Google Nano Banana and local Stable Diffusion 1.5 with LCM-LoRA, as well as illustrations drawn by Lahiru Kavinda in CorelDRAW Graphics Suite. See the [published attribution](https://lahirukavinda.com/tools/microbioflow/#icons) and the technical report for details.

## License

[MicroBioFlow Studio Software License](LICENSE.txt). Academic and commercial use of the unmodified software is free. Modification, republication, redistribution, and rehosting require prior written permission from the copyright holder.
