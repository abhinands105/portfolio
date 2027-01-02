import Scene from "../../components/Scene";
import "./Blog.css";
export default function Blog() {
  const blogs = [
    {
      title: "Building a Spider-Verse Dataset Pipeline",
      date: "2026",
      category: "Computer Vision",
      description:
        "How I collected, cleaned and processed thousands of Spider-Verse clips for AI training and LoRA development.",
    },
    {
      title: "Training LoRAs for Cartoon Style Generation",
      date: "2026",
      category: "Generative AI",
      description: "Lessons learned while training custom LoRAs using SDXL, Kohya and curated datasets.",
    },
    {
      title: "Creating a Multimodal RAG System",
      date: "2026",
      category: "RAG",
      description: "Using FAISS, Qwen-VL and local LLMs to build image-aware retrieval systems.",
    },
    {
      title: "Pinterest Dataset Collection at Scale",
      date: "2025",
      category: "Data Engineering",
      description: "Automating image collection and duplicate removal for large AI datasets.",
    },
    {
      title: "Future of Generative AI Products",
      date: "2025",
      category: "AI",
      description: "Exploring opportunities in AI SaaS, Agentic AI and multimodal systems.",
    },
  ];

  const notes = [
    [
      "Start with shots, not individual frames. A three-second pan can yield dozens of nearly identical images. Sample a few frames from each shot, then compare nearby candidates to keep changes in pose, lighting and composition.",
      "Keep each shot in one dataset split. If adjacent frames land in training and validation, a model can appear to generalize simply because it has already seen the same scene. Review a contact sheet from each split before training.",
    ],
    [
      "A useful style dataset varies the subject while keeping the visual treatment consistent. If every example features a red jacket, the model may learn that red jackets are part of the style.",
      "Caption recurring objects explicitly. Compare checkpoints with the same seed and prompts, including one subject missing from the dataset. Look for consistent line work and shading without losing control of the subject.",
    ],
    [
      "A chart can answer a question that its surrounding text never mentions. Keep a page identifier with each image, its caption and the nearby text so retrieval can reunite them.",
      "Index text embeddings in FAISS, retrieve the closest passages and pass the linked images to a vision-language model. Test with questions that require reading axis labels, then check whether the answer cites the correct page.",
    ],
    [
      "Start with images you have permission to use and preserve their source and license alongside each file. A manifest lets a collection job resume without downloading the same files twice.",
      "Exact file checks catch copies, while visual similarity can flag resized versions. Review borderline pairs before merging them. A small change in text or a diagram label may be the most important difference.",
    ],
    [
      "Consider an assistant that turns a sketch into a product mockup. The first render is only one step. The user may want to change the material while preserving the shape, camera angle and lighting.",
      "A useful product keeps a history of inputs and edits, lets the user compare alternatives and makes it easy to undo a change. Measure how many edits it takes to reach an acceptable result alongside generation speed.",
    ],
  ];
  const themes = ["film", "diffusion", "rag", "tycoon", "agent"] as const;
  return (
    <main className="journal">
      <h1 className="gradient-text">Blog & Insights</h1>
      <div className="journal-grid">
        {blogs.map((post, i) => (
          <article className="glass" key={post.title}>
            <Scene theme={themes[i]} />
            <div className="journal-copy">
              <small>
                {post.category} · {post.date}
              </small>
              <h2>{post.title}</h2>
              <p>{post.description}</p>
              <details>
                <summary>
                  <span>Read article ↓</span>
                  <span>Close article ↑</span>
                </summary>
                {notes[i].map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </details>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
