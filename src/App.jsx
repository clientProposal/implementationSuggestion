import { useRef, useEffect } from 'react'
import WebViewer from '@pdftron/webviewer';
import showCustomConfirm from './showModal';
import useEndpoint from './endpoint';
import { fullAPI, initialDoc, licenseKey, path, disabledElements } from './configWebViewerInstantiation';
import { approvalButton, createHighlight, includeHighlight } from './configTextPopupButton';
import { 
  connectUiAndPdfAnnotationMatch, 
  getTextExtractionTools, 
  createJsonOfApprovalProcess, 
  doesCustomDataMatch, 
  getIdAndComments, 
  prepareForTextExtraction 
} from './configApprovalProcess';

function App() {
  const viewer = useRef(null);
  const hasBeenInitialized = useRef(false);
  const inst = useRef(null);


  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('Testing server endpoint...');
      useEndpoint();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hasBeenInitialized.current) {
      hasBeenInitialized.current = true;
      WebViewer(
        {
          path,
          licenseKey,
          initialDoc,
          fullAPI,
          disabledElements
        },
        viewer.current
      ).then(async (instance) => {
        const { Core: { documentViewer, annotationManager, PDFNet, Annotations }, UI } = instance;

        UI.textPopup.add({
          type: 'actionButton',
          dataElement: 'approvalButton',
          img: approvalButton,
          onClick: async () => {
            const selection = documentViewer.getSelectedText();
            const approved = await showCustomConfirm(selection);
            const textQuads = Object.values(await documentViewer.getSelectedTextQuads())[0];
            if (textQuads && textQuads.length > 0 && approved) {
              const highlight = createHighlight(new Annotations.TextHighlightAnnotation(), textQuads, new Annotations.Color(255, 255, 0), documentViewer.getCurrentPage(), annotationManager.getCurrentUser());
              includeHighlight(highlight, annotationManager);
              UI.openElements(["notesPanel"]);
            }
          },
        });
        annotationManager.addEventListener('annotationChanged', async (annotations, action) => {
          await PDFNet.runWithCleanup(async () => {
            let finalAnnotation;
            const { Id, comment } = getIdAndComments(annotations[0]);
            connectUiAndPdfAnnotationMatch(annotations[0], Id);
            const pdf = await prepareForTextExtraction(annotationManager, documentViewer, PDFNet);
            const { page, rectangle, te } = await getTextExtractionTools(pdf, PDFNet.TextExtractor);
            te.begin(page, rectangle);
            const numAnnots = await page.getNumAnnots();
            for (let i = 0; i <= numAnnots; i++) {
              const customDataMatches = await doesCustomDataMatch(i, page, Id);
              if (customDataMatches) finalAnnotation = customDataMatches;
            }
            if (action === "modify") {
              const str = createJsonOfApprovalProcess((await (te.getTextUnderAnnot(finalAnnotation))), comment)
              useEndpoint(str);
            }
          })
        });
      });
    }
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh' }} className="webviewer" ref={viewer}></div>
  );
}

export default App
