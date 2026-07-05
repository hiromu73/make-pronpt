"use client";

import { useState } from "react";
import { createSession } from "@/app/actions/sessions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ProviderOption } from "@/lib/llm/config";

const CUSTOM_PRESET_LABEL = "その他(自由入力)";

const OUTPUT_FORMAT_PRESETS = [
  "文章",
  "箇条書き・リスト",
  "表形式",
  "コード",
  "手順・ステップ形式",
  CUSTOM_PRESET_LABEL,
];
const ANSWER_LENGTH_PRESETS = ["短め(数行程度)", "普通", "長め・詳細に", CUSTOM_PRESET_LABEL];
const ANSWER_LEVEL_PRESETS = ["初心者向け", "中級者向け", "専門家向け", CUSTOM_PRESET_LABEL];

function fieldClass() {
  return "h-9 rounded-lg border border-input bg-background px-2.5 text-sm";
}

function TextField({
  name,
  label,
  placeholder,
  required,
}: {
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        required={required}
        placeholder={placeholder}
        className={fieldClass()}
      />
    </div>
  );
}

function PresetField({
  name,
  label,
  presets,
  required,
  placeholder,
}: {
  name: string;
  label: string;
  presets: string[];
  required?: boolean;
  placeholder?: string;
}) {
  const [preset, setPreset] = useState("");
  const isCustom = preset === CUSTOM_PRESET_LABEL;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${name}Preset`} className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </label>
      <select
        id={`${name}Preset`}
        name={`${name}Preset`}
        value={preset}
        onChange={(e) => setPreset(e.target.value)}
        required={required && !isCustom}
        className={fieldClass()}
      >
        <option value="">選択してください</option>
        {presets.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      {isCustom && (
        <input
          type="text"
          name={`${name}Custom`}
          required={required}
          placeholder={placeholder}
          className={fieldClass()}
        />
      )}
    </div>
  );
}

export function NewSessionForm({ providers }: { providers: ProviderOption[] }) {
  const [providerId, setProviderId] = useState<string>(providers[0]?.id ?? "");
  const selectedProvider = providers.find((p) => p.id === providerId) ?? providers[0];

  return (
    <form action={createSession} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="initialInput" className="text-sm font-medium">
          生成したい内容 <span className="text-destructive">*</span>
        </label>
        <Textarea
          id="initialInput"
          name="initialInput"
          required
          rows={4}
          placeholder="例: アプリのアイデアを考えて"
        />
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-semibold">5W1Hで状況を整理(任意)</h2>
          <p className="text-xs text-muted-foreground">
            分かる範囲で入力すると、より的確な深掘り質問が作られます
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField name="who" label="誰が/誰のために(Who)" placeholder="例: 一人暮らしの初心者" />
          <TextField name="when" label="いつ(When)" placeholder="例: 平日の夜、忙しい時" />
          <TextField name="where" label="どこで(Where)" placeholder="例: 自宅のキッチンで" />
          <TextField name="what" label="具体的に何を(What)" placeholder="例: 15分で作れる料理" />
          <TextField name="why" label="なぜ・目的(Why)" placeholder="例: 自炊を続けやすくしたい" />
          <TextField name="how" label="どのように(How)" placeholder="例: スマホで手順を見ながら" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">詳細設定</h2>
        <TextField
          name="role"
          label="AIに演じてほしい役割(ロール)"
          placeholder="例: プロの料理研究家として"
          required
        />
        <PresetField
          name="outputFormat"
          label="出力形式"
          presets={OUTPUT_FORMAT_PRESETS}
          placeholder="例: レシピカード形式"
          required
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="referenceInfo" className="text-sm font-medium">
            参考情報・背景
          </label>
          <Textarea
            id="referenceInfo"
            name="referenceInfo"
            rows={2}
            placeholder="例: 過去に似たアプリで挫折した経験がある"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <PresetField
            name="answerLength"
            label="回答の長さ"
            presets={ANSWER_LENGTH_PRESETS}
            placeholder="例: 800字程度"
          />
          <PresetField
            name="answerLevel"
            label="回答のレベル"
            presets={ANSWER_LEVEL_PRESETS}
            placeholder="例: 中学生でも分かるレベル"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor="provider" className="text-sm font-medium">
            プロバイダ
          </label>
          <select
            id="provider"
            name="provider"
            value={providerId}
            onChange={(e) => setProviderId(e.target.value)}
            className={fieldClass()}
          >
            {providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor="model" className="text-sm font-medium">
            モデル
          </label>
          <select
            id="model"
            name="model"
            defaultValue={selectedProvider?.defaultModel}
            className={fieldClass()}
          >
            {selectedProvider?.models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Button type="submit" className="self-start">
        深掘りを始める
      </Button>
    </form>
  );
}
