import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const useLocalApis = process.env.USE_LOCAL_APIS === 'true';
    
    if (useLocalApis) {
      try {
        // Use local Stable Diffusion WebUI
        const sdResponse = await fetch(process.env.STABLE_DIFFUSION_API_URL!, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt: prompt,
            negative_prompt: 'blurry, low quality, distorted',
            steps: 20,
            cfg_scale: 7,
            width: 512,
            height: 512,
            sampler_name: 'DPM++ 2M Karras',
          }),
        });

        if (!sdResponse.ok) {
          throw new Error('Stable Diffusion API request failed');
        }

        const sdData = await sdResponse.json();
        
        if (sdData.images && sdData.images.length > 0) {
          // Convert base64 to data URL
          const imageDataUrl = `data:image/png;base64,${sdData.images[0]}`;
          return NextResponse.json({ imageUrl: imageDataUrl });
        } else {
          throw new Error('No image generated');
        }
      } catch (error) {
        console.error('Stable Diffusion connection failed:', error);
        return NextResponse.json({ 
          error: 'Image generation service is not available. Please make sure Stable Diffusion WebUI is running on http://127.0.0.1:7860' 
        }, { status: 503 });
      }
    } else {
      // Use Replicate (fallback)
      const replicateResponse = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
        },
        body: JSON.stringify({
          version: 'ac732df83cea7fff18b8472768c88ad041fa750ff7682a21affe81863cbe77e4',
          input: {
            prompt: prompt,
            width: 512,
            height: 512,
            num_inference_steps: 20,
          },
        }),
      });

      if (!replicateResponse.ok) {
        throw new Error('Replicate API request failed');
      }

      const replicateData = await replicateResponse.json();
      
      // Poll for completion
      let prediction = replicateData;
      while (prediction.status === 'starting' || prediction.status === 'processing') {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
          headers: {
            'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
          },
        });
        prediction = await statusResponse.json();
      }

      if (prediction.status === 'succeeded' && prediction.output) {
        return NextResponse.json({ imageUrl: prediction.output[0] });
      } else {
        throw new Error('Image generation failed');
      }
    }
  } catch (error) {
    console.error('Image API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    );
  }
}
