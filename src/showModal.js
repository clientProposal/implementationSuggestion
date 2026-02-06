    export default function showCustomConfirm(selectedText) {
      return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.id = 'customConfirmModal';
        modal.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          z-index: 999999;
          display: flex;
          align-items: center;
          justify-content: center;
        `;
        
        const dialog = document.createElement('div');
        dialog.style.cssText = `
          background: white;
          padding: 25px;
          max-width: 500px;
          width: 90%;
          display: flex;
          flex-direction: column;
        `;
        
        const title = document.createElement('h3');
        title.textContent = 'Begin Approval Process?';

        const message = document.createElement('p');
        message.textContent = 'Do you wish to begin updating this clause?';
        const textDisplay = document.createElement('div');
        textDisplay.textContent = selectedText;
        const buttonContainer = document.createElement('div');

        
        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = 'Cancel';

        cancelBtn.onclick = () => {
          document.body.removeChild(modal);
          resolve(false);
        };
        
        const confirmBtn = document.createElement('button');
        confirmBtn.textContent = 'Begin Updating';
        confirmBtn.onclick = () => {
          document.body.removeChild(modal);
          resolve(true);
        };
        
        buttonContainer.appendChild(cancelBtn);
        buttonContainer.appendChild(confirmBtn);
        
        dialog.appendChild(title);
        dialog.appendChild(message);
        dialog.appendChild(textDisplay);
        dialog.appendChild(buttonContainer);
        modal.appendChild(dialog);
        
        document.body.appendChild(modal);
        
        confirmBtn.focus();
        
        const handleKeydown = (e) => {
          if (e.key === 'Escape') {
            document.body.removeChild(modal);
            document.removeEventListener('keydown', handleKeydown);
            resolve(false);
          }
        };
        
        document.addEventListener('keydown', handleKeydown);
        
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            document.body.removeChild(modal);
            document.removeEventListener('keydown', handleKeydown);
            resolve(false);
          }
        });
      });
    }